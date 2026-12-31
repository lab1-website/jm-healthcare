import mongoose from 'mongoose';
import { Booking } from '../models/model.booking.js';
import { TestItem } from '../models/model.test.js';
import { Enquiry } from '../models/model.enquiry.js';
import {
  getSyncStatus,
  sendBookingToLIS,
} from '../services/service.lifecareserver.js';

const VALID_BOOKING_STATUSES = ['Pending', 'Confirmed', 'Collected', 'Cancelled'];
const VALID_ENQUIRY_STATUSES = ['New', 'Contacted', 'Closed'];

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getAdminStats(_req, res, next) {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalBookings,
      pendingBookings,
      todayBookings,
      activeTests,
      newEnquiries,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'Pending' }),
      Booking.countDocuments({ createdAt: { $gte: startOfToday } }),
      TestItem.countDocuments({ isActive: true }),
      Enquiry.countDocuments({ status: 'New' }),
    ]);

    return res.json({
      success: true,
      stats: {
        totalBookings,
        pendingBookings,
        todayBookings,
        activeTests,
        newEnquiries,
      },
      syncStatus: getSyncStatus(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminBookings(req, res, next) {
  try {
    const status = String(req.query.status || '').trim();
    const search = String(req.query.search || '').trim();
    const limit = Math.min(
      Math.max(Number.parseInt(String(req.query.limit || '100'), 10) || 100, 1),
      500
    );

    const filter = {};
    if (status && status.toLowerCase() !== 'all') {
      const matched = VALID_BOOKING_STATUSES.find(
        (s) => s.toLowerCase() === status.toLowerCase()
      );
      if (matched) filter.status = matched;
    }

    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { bookingId: rx },
        { fullName: rx },
        { phone: rx },
        { locality: rx },
        { lisReferenceId: rx },
      ];
    }

    const bookings = await Booking.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('-__v')
      .lean();

    return res.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateBookingStatus(req, res, next) {
  try {
    const id = String(req.params.id || '').trim();
    const rawStatus = String(req.body?.status || '').trim();
    const matchedStatus = VALID_BOOKING_STATUSES.find(
      (s) => s.toLowerCase() === rawStatus.toLowerCase()
    );

    if (!matchedStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${VALID_BOOKING_STATUSES.join(', ')}.`,
      });
    }

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { bookingId: id }] }
      : { bookingId: id };

    const updated = await Booking.findOneAndUpdate(
      query,
      { $set: { status: matchedStatus } },
      { returnDocument: 'after' }
    ).lean();

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    return res.json({
      success: true,
      booking: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function retryBookingLisSync(req, res, next) {
  try {
    const id = String(req.params.id || '').trim();
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { bookingId: id }] }
      : { bookingId: id };

    const booking = await Booking.findOne(query);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const lisResult = await sendBookingToLIS(booking);
    booking.lisSyncStatus = lisResult.status;
    booking.lisSyncError = lisResult.error || '';
    if (lisResult.lisReferenceId) {
      booking.lisReferenceId = lisResult.lisReferenceId;
    }
    if (lisResult.status === 'synced') {
      booking.lisSyncedAt = new Date();
    }
    await booking.save();

    return res.json({
      success: lisResult.status === 'synced',
      lisSyncStatus: booking.lisSyncStatus,
      lisSyncError: booking.lisSyncError,
      booking,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateEnquiryStatus(req, res, next) {
  try {
    const id = String(req.params.id || '').trim();
    const rawStatus = String(req.body?.status || '').trim();
    const matched = VALID_ENQUIRY_STATUSES.find(
      (s) => s.toLowerCase() === rawStatus.toLowerCase()
    );

    if (!matched) {
      return res.status(400).json({
        success: false,
        message: `Invalid enquiry status. Allowed values: ${VALID_ENQUIRY_STATUSES.join(', ')}.`,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry ID.',
      });
    }

    const updated = await Enquiry.findByIdAndUpdate(
      id,
      { $set: { status: matched } },
      { returnDocument: 'after' }
    ).lean();

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      });
    }

    return res.json({ success: true, enquiry: updated });
  } catch (err) {
    return next(err);
  }
}
