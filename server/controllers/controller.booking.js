import mongoose from 'mongoose';
import { Booking } from '../models/model.booking.js';
import { TestItem } from '../models/model.test.js';
import { Doctor } from '../models/model.doctor.js';
import { ENV } from '../config/config.env.js';
import { uploadPrescriptionBuffer } from '../services/service.cloudinary.js';
import {
  normalizeTestType,
  sendBookingToLIS,
} from '../services/service.lifecareserver.js';

function normalizeIndianPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
}

function normalizeGender(raw) {
  const g = String(raw || '').trim().toLowerCase();
  if (g === 'female' || g === 'f') return 'Female';
  if (g === 'other' || g === 'o') return 'Other';
  return 'Male';
}

function normalizeAgeUnit(raw) {
  const u = String(raw || '').trim().toLowerCase();
  if (u === 'months' || u === 'month' || u === 'm') return 'Months';
  if (u === 'days' || u === 'day' || u === 'd') return 'Days';
  return 'Years';
}

function normalizeTitle(raw, gender) {
  const allowed = ['Mr', 'Ms', 'Mrs', 'Dr', 'Master', 'Baby', 'Miss'];
  const cleaned = String(raw || '').trim().replace(/\.$/, '');
  const matched = allowed.find((item) => item.toLowerCase() === cleaned.toLowerCase());
  if (matched) return matched === 'Miss' ? 'Ms' : matched;
  return gender === 'Female' ? 'Ms' : 'Mr';
}

async function generateUniqueBookingId() {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 15; attempt += 1) {
    const rand = String(Math.floor(1000 + Math.random() * 9000));
    const candidate = `BK-${year}-${rand}`;
    const exists = await Booking.exists({ bookingId: candidate });
    if (!exists) return candidate;
  }
  return `BK-${year}-${Date.now().toString().slice(-6)}`;
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Resolves incoming testsRequested array against MongoDB TestItem catalog so each item
 * carries the master testCode, normalized LIS type (TEST|PROF|PKG|TEMPLATE), name, and
 * authoritative server-side price (never trusting client prices).
 */
async function resolveStructuredTests(rawTests = []) {
  if (!Array.isArray(rawTests) || rawTests.length === 0) {
    return { testsRequested: [], totalPrice: 0 };
  }

  const codesToLookup = rawTests
    .map((item) => String(item?.testCode || item?.id || '').trim())
    .filter(Boolean);

  const masterItems =
    codesToLookup.length > 0
      ? await TestItem.find({ testCode: { $in: codesToLookup } }).lean()
      : [];

  const byCode = new Map(masterItems.map((doc) => [doc.testCode.toUpperCase(), doc]));

  const resolved = [];
  let totalPrice = 0;

  for (const item of rawTests) {
    const candidateCode = String(item?.testCode || item?.id || '').trim();
    const candidateName = String(item?.name || '').trim();
    if (!candidateCode && !candidateName) continue;

    let master = candidateCode ? byCode.get(candidateCode.toUpperCase()) : null;

    if (!master && candidateName) {
      master = await TestItem.findOne({
        name: new RegExp(`^${escapeRegex(candidateName)}$`, 'i'),
      }).lean();
    }

    if (master) {
      const price = Number(master.price) || 0;
      totalPrice += price;
      resolved.push({
        id: master.testCode,
        testCode: master.testCode,
        type: master.type,
        lisType: master.lisType,
        name: master.name,
        price,
        category: master.category || '',
      });
    } else {
      const { type, lisType } = normalizeTestType(item?.type, candidateCode);
      resolved.push({
        id: candidateCode,
        testCode: candidateCode,
        type: candidateCode ? type : 'Custom',
        lisType,
        name: candidateName || candidateCode,
        price: 0,
        category: String(item?.category || '').trim(),
      });
    }
  }

  return { testsRequested: resolved, totalPrice };
}

function formatBookingForLIS(booking) {
  const regDate =
    booking.preferredDate && /^\d{4}-\d{2}-\d{2}$/.test(booking.preferredDate)
      ? booking.preferredDate
      : booking.createdAt
        ? new Date(booking.createdAt).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);

  const fullAddress = [
    booking.address,
    booking.locality,
    booking.landmark ? `Landmark: ${booking.landmark}` : '',
    booking.city,
    booking.pincode ? `PIN-${booking.pincode}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  return {
    STATUS: 'SUCCESS',
    bookingId: booking.bookingId,
    patient: {
      title: booking.title || 'Mr',
      name: booking.fullName,
      mobile: booking.phone,
      age: booking.age,
      age_unit: booking.ageUnit || 'Years',
      gender: booking.gender || 'Male',
      regDate,
      collectionType: booking.collectionType || 'Home Collection',
      sampleType: booking.sampleType || (booking.collectionType === 'Inside' ? 'Inside' : 'Outside'),
      outsideSample: booking.collectionType !== 'Inside',
      referedDr: booking.referedDr || 'Self',
      referedDrId: booking.referedDrId || '',
      doctorForCommission: booking.doctorForCommission || booking.referedDr || 'Self',
      commissionDoctor: booking.doctorForCommission || booking.referedDr || 'Self',
      commissionDoctorId: booking.commissionDoctorId || booking.referedDrId || '',
      collectionCenter: booking.collectionCenter || ENV.LAB_COLLECTION_CENTER,
      branch: booking.branch || ENV.LAB_BRANCH_ID || '0',
      address: fullAddress,
      email: booking.email || '',
    },
    tests: (booking.testsRequested || []).map((t) => ({
      type: t.lisType || 'TEST',
      id: t.testCode || t.id || '',
      name: t.name,
    })),
  };
}

function toPublicPatientConfirmation(booking) {
  return {
    bookingId: booking.bookingId,
    lisReferenceId: booking.lisReferenceId || '',
    lisSyncStatus: booking.lisSyncStatus,
    collectionType: booking.collectionType,
    title: booking.title,
    fullName: booking.fullName,
    age: booking.age,
    ageUnit: booking.ageUnit,
    gender: booking.gender,
    phone: booking.phone,
    mobile2: booking.mobile2,
    email: booking.email,
    patientCount: booking.patientCount,
    referedDr: booking.referedDr,
    address: booking.address,
    locality: booking.locality,
    landmark: booking.landmark,
    city: booking.city,
    pincode: booking.pincode,
    preferredDate: booking.preferredDate,
    timeSlot: booking.timeSlot,
    timeSlotLabel: booking.timeSlotLabel,
    fastingStatus: booking.fastingStatus,
    hasPrescription: booking.hasPrescription,
    paymentMode: booking.paymentMode,
    customTests: booking.customTests,
    instructions: booking.instructions,
    prescriptionUrl: booking.prescriptionUrl,
    prescriptionExtension: booking.prescriptionExtension,
    testsRequested: (booking.testsRequested || []).map((t) => ({
      testCode: t.testCode || t.id || '',
      type: t.type,
      name: t.name,
      price: Number(t.price) || 0,
      category: t.category || '',
    })),
    totalPrice: Number(booking.totalPrice) || 0,
    createdAt: booking.createdAt,
  };
}

export async function uploadPrescription(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No prescription file uploaded. Use form field name "prescription".',
      });
    }

    const uploaded = await uploadPrescriptionBuffer(
      req.file.buffer,
      req.file.mimetype,
      req.file.originalname
    );

    return res.status(201).json({
      success: true,
      prescriptionUrl: uploaded.prescriptionUrl,
      prescriptionExtension: uploaded.prescriptionExtension,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createBooking(req, res, next) {
  try {
    const body = req.body || {};

    const fullName = String(body.fullName || body.patientName || '').trim();
    const phone = normalizeIndianPhone(body.phone || body.mobile);
    const mobile2 = normalizeIndianPhone(body.mobile2 || body.alternatePhone);
    const ageNum = Number(body.age);

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the patient’s full name.',
      });
    }
    if (phone.length !== 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit mobile number.',
      });
    }
    if (!Number.isFinite(ageNum) || ageNum < 0 || ageNum > 130) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid patient age.',
      });
    }

    const gender = normalizeGender(body.gender);
    const ageUnit = normalizeAgeUnit(body.ageUnit || body.age_unit);
    const title = normalizeTitle(body.title, gender);
    const collectionType =
      body.collectionType === 'Inside' ? 'Inside' : 'Home Collection';
    const sampleType =
      String(body.sampleType || '').trim() ||
      (collectionType === 'Inside' ? 'Inside' : 'Outside');
    const outsideSample = collectionType !== 'Inside';

    const referedDr =
      String(body.referedDr || body.referredBy || body.doctorName || 'Self').trim() ||
      'Self';
    let referedDrId = String(body.referedDrId || '').trim();

    if (!referedDrId && referedDr.toLowerCase() !== 'self') {
      const doctorDoc = await Doctor.findOne({
        name: new RegExp(`^${escapeRegex(referedDr)}$`, 'i'),
        isActive: true,
      }).lean();
      if (doctorDoc) {
        referedDrId = doctorDoc.doctorId;
      }
    }

    const { testsRequested, totalPrice } = await resolveStructuredTests(
      body.testsRequested || body.tests
    );

    const bookingId = await generateUniqueBookingId();

    const booking = await Booking.create({
      bookingId,
      type: String(body.type || 'sample_collection'),
      collectionType,
      sampleType,
      outsideSample,
      title,
      fullName,
      age: ageNum,
      ageUnit,
      gender,
      phone,
      mobile2,
      email: String(body.email || '').trim(),
      patientCount: Math.max(1, Number.parseInt(String(body.patientCount || 1), 10) || 1),
      referedDr,
      referedDrId,
      doctorForCommission: referedDr,
      commissionDoctorId: referedDrId,
      collectionCenter: String(body.collectionCenter || ENV.LAB_COLLECTION_CENTER).trim(),
      branch: String(body.branch ?? ENV.LAB_BRANCH_ID ?? '0').trim(),
      address: String(body.address || '').trim(),
      locality: String(body.locality || '').trim(),
      landmark: String(body.landmark || '').trim(),
      city: String(body.city || 'Midnapore').trim(),
      pincode: String(body.pincode || '721101').trim(),
      preferredDate: String(body.preferredDate || body.date || '').trim(),
      timeSlot: String(body.timeSlot || body.preferredTimeSlot || '').trim(),
      timeSlotLabel: String(
        body.timeSlotLabel || body.preferredTimeSlot || body.timeSlot || ''
      ).trim(),
      fastingStatus: String(body.fastingStatus || '').trim(),
      hasPrescription: String(body.hasPrescription || '').trim(),
      paymentMode: String(body.paymentMode || 'UPI / Google Pay').trim(),
      customTests: String(body.customTests || '').trim(),
      instructions: String(body.instructions || body.notes || '').trim(),
      prescriptionUrl: String(body.prescriptionUrl || '').trim(),
      prescriptionExtension: String(body.prescriptionExtension || '').trim().toUpperCase(),
      testsRequested,
      totalPrice,
      consentToContact: body.consentToContact !== false,
    });

    // Forward booking to Main LIS Server (SEND_BOOKING)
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

    return res.status(201).json({
      success: true,
      bookingId: booking.bookingId,
      lisReferenceId: booking.lisReferenceId || '',
      lisSyncStatus: booking.lisSyncStatus,
      booking: toPublicPatientConfirmation(booking),
    });
  } catch (err) {
    return next(err);
  }
}

export async function listBookingsForLIS(req, res, next) {
  try {
    const search = String(req.query.search || req.query.q || '').trim();
    const limit = Math.min(Math.max(Number.parseInt(String(req.query.limit || '50'), 10) || 50, 1), 1000);

    const filter = {};
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ bookingId: rx }, { fullName: rx }, { phone: rx }, { lisReferenceId: rx }];
    }

    const docs = await Booking.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('bookingId fullName age ageUnit createdAt')
      .lean();

    return res.json({
      STATUS: 'SUCCESS',
      success: true,
      count: docs.length,
      bookings: docs.map((doc) => ({
        bookingId: doc.bookingId,
        name: doc.fullName,
        age: doc.age,
        age_unit: doc.ageUnit || 'Years',
        createdAt: doc.createdAt,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getBookingForLIS(req, res, next) {
  try {
    const lookupId = String(
      req.params.id || req.query.id || req.query.bookingId || ''
    ).trim();

    if (!lookupId) {
      return listBookingsForLIS(req, res, next);
    }

    const orClauses = [{ bookingId: lookupId }, { lisReferenceId: lookupId }];
    if (mongoose.Types.ObjectId.isValid(lookupId)) {
      orClauses.push({ _id: lookupId });
    }

    const booking = await Booking.findOne({ $or: orClauses }).lean();

    if (!booking) {
      return res.status(404).json({
        STATUS: 'ERROR',
        success: false,
        message: `Booking not found for id "${lookupId}".`,
      });
    }

    return res.json(formatBookingForLIS(booking));
  } catch (err) {
    return next(err);
  }
}

export async function handleBookingsRootGet(req, res, next) {
  const id = String(req.query.id || req.query.bookingId || '').trim();
  if (id) {
    return getBookingForLIS(req, res, next);
  }
  return listBookingsForLIS(req, res, next);
}
