import { Enquiry } from '../models/model.enquiry.js';

export async function createEnquiry(req, res, next) {
  try {
    const name = String(req.body?.name || '').trim();
    const phone = String(req.body?.phone || '').replace(/\D/g, '').slice(-10);
    const email = String(req.body?.email || '').trim();
    const message = String(req.body?.message || '').trim();

    if (!name || phone.length < 10 || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, valid 10-digit phone number, and message are required.',
      });
    }

    const doc = await Enquiry.create({ name, phone, email, message });

    return res.status(201).json({
      success: true,
      enquiryId: doc._id,
      message: 'Enquiry saved successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function listEnquiries(_req, res, next) {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).limit(200).lean();
    return res.json({ success: true, count: enquiries.length, enquiries });
  } catch (err) {
    return next(err);
  }
}
