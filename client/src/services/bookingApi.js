import { CLINIC, HOME_COLLECTION_SLOTS, buildWhatsAppHref } from '../config/clinic';

/**
 * =========================================================================
 * J.M. HEALTH CARE — MERN API CLIENT
 * =========================================================================
 * Connects the React frontend to the Express + MongoDB backend (`server/`).
 * - In local dev: Vite proxies `/api/*` -> `http://localhost:5000`.
 * - In production: set `VITE_API_BASE_URL` if backend is on a separate domain.
 * =========================================================================
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/i, '');

const REQUEST_TIMEOUT_MS = 20000;
const LAST_BOOKING_STORAGE_KEY = 'jm_healthcare_last_booking_v2';

function apiUrl(path) {
  return `${API_BASE_URL}${path}`;
}

async function requestJson(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(apiUrl(path), {
      headers: {
        Accept: 'application/json',
        ...(options.body && !(options.body instanceof FormData)
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(options.headers || {}),
      },
      ...options,
      signal: controller.signal,
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const error = new Error(
        data?.message || `Request failed with status ${response.status}`
      );
      error.status = response.status;
      throw error;
    }

    return data;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function formatPrice(price) {
  const num = Number(price);
  return Number.isFinite(num) && num > 0 ? `₹${num}` : 'On Enquiry';
}

export function calculateEstimatedTotal(items = []) {
  let total = 0;
  let hasEnquiry = false;
  for (const item of items) {
    const num = Number(item?.price);
    if (Number.isFinite(num) && num > 0) {
      total += num;
    } else {
      hasEnquiry = true;
    }
  }
  const label =
    total > 0
      ? hasEnquiry
        ? `₹${total} + On Enquiry`
        : `₹${total}`
      : items.length > 0
        ? 'On Enquiry'
        : '—';

  return { total, hasEnquiry, label };
}

/**
 * Fetch active tests & packages synced from the Main LIS Server via MongoDB.
 */
export async function fetchTests({
  category = '',
  type = '',
  search = '',
  limit = 1500,
} = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  if (type && type !== 'all') params.set('type', type);
  if (search && search.trim()) params.set('search', search.trim());
  if (limit) params.set('limit', String(limit));

  const query = params.toString();
  const data = await requestJson(`/api/tests${query ? `?${query}` : ''}`);
  return Array.isArray(data?.tests) ? data.tests : [];
}

export async function fetchTestCategories() {
  const data = await requestJson('/api/tests/categories');
  return Array.isArray(data?.categories) ? data.categories : [];
}

export async function fetchPackages() {
  const data = await requestJson('/api/tests/packages');
  return Array.isArray(data?.packages) ? data.packages : [];
}

export function buildBookTestHref(test) {
  const params = new URLSearchParams({
    testCode: test?.testCode || test?.id || '',
    testName: test?.name || '',
    testType: test?.type || 'Test',
    testCategory: test?.category || '',
    testPrice: String(Number(test?.price) || 0),
  });
  return `/book-home-collection?${params.toString()}`;
}

/**
 * Step A (Optional): Upload prescription image/PDF to backend (Cloudinary / Base64 fallback).
 * Multipart field name MUST be "prescription" (max 10 MB).
 */
export async function uploadPrescriptionFile(file) {
  const formData = new FormData();
  formData.append('prescription', file);

  const data = await requestJson('/api/bookings/prescription', {
    method: 'POST',
    body: formData,
  });

  return {
    prescriptionUrl: data?.prescriptionUrl || '',
    prescriptionExtension: data?.prescriptionExtension || '',
  };
}

export function buildBookingPayload(formValues, selectedItems = []) {
  const slotObj = HOME_COLLECTION_SLOTS.find(
    (slot) => slot.value === formValues.preferredTimeSlot
  );

  const testsRequested = selectedItems.map((item) => ({
    id: item.testCode || item.id || '',
    testCode: item.testCode || '',
    type: item.type || 'Test',
    name: item.name || item.label || '',
    price: Number(item.price) || 0,
    category: item.category || '',
  }));

  const { total } = calculateEstimatedTotal(testsRequested);

  const cleanPhone = String(formValues.phone || '').replace(/\D/g, '').slice(-10);
  const cleanMobile2 = formValues.alternatePhone
    ? String(formValues.alternatePhone).replace(/\D/g, '').slice(-10)
    : '';

  return {
    type: 'sample_collection',
    collectionType: formValues.collectionType || 'Home Collection',
    sampleType: formValues.collectionType === 'Inside' ? 'Inside' : 'Outside',
    title: formValues.title || (formValues.gender === 'Female' ? 'Ms' : 'Mr'),
    fullName: formValues.fullName.trim(),
    age: Number(formValues.age),
    ageUnit: formValues.ageUnit || 'Years',
    gender: formValues.gender || 'Male',
    phone: cleanPhone,
    mobile2: cleanMobile2,
    email: formValues.email.trim(),
    patientCount: Number(formValues.patientCount) || 1,
    referedDr: formValues.referedDr?.trim() || 'Self',
    address: formValues.address.trim(),
    locality: formValues.locality.trim(),
    landmark: formValues.landmark.trim(),
    city: 'Midnapore',
    pincode: formValues.pincode.trim() || CLINIC.address.pincode,
    preferredDate: formValues.preferredDate,
    timeSlot: formValues.preferredTimeSlot,
    timeSlotLabel: slotObj ? slotObj.label : formValues.preferredTimeSlot,
    fastingStatus: formValues.fastingStatus,
    hasPrescription: formValues.hasPrescription,
    paymentMode: formValues.paymentMode,
    customTests: formValues.customTests.trim(),
    instructions: formValues.specialInstructions.trim(),
    prescriptionUrl: formValues.prescriptionUrl || '',
    prescriptionExtension: formValues.prescriptionExtension || '',
    testsRequested,
    totalPrice: total,
    consentToContact: Boolean(formValues.consentToContact),
  };
}

export function formatBookingWhatsAppMessage(booking, bookingId = '') {
  const displayId = bookingId || booking.bookingId || 'Pending';
  const requested = booking.testsRequested || [];
  const testNames =
    requested
      .map((t) => `${t.name} (${formatPrice(t.price)})`)
      .join(', ') || 'None selected';
  const estimate = calculateEstimatedTotal(requested);

  const lines = [
    `Hello J.M. Health Care, I have requested a ${booking.collectionType || 'Home Collection'}.`,
    ``,
    `Booking ID: ${displayId}`,
    `Patient: ${booking.title || ''} ${booking.fullName} (${booking.age} ${booking.ageUnit || 'Years'}, ${booking.gender})`.replace(/\s+/g, ' ').trim(),
    `Phone: ${booking.phone}${booking.mobile2 ? ` / Alt: ${booking.mobile2}` : ''}`,
    booking.email ? `Email: ${booking.email}` : null,
    `No. of Patients: ${booking.patientCount || 1}`,
    booking.referedDr && booking.referedDr !== 'Self'
      ? `Referring Doctor: ${booking.referedDr}`
      : null,
    ``,
    `Tests / Packages: ${testNames}`,
    requested.length > 0 ? `Estimated Total: ${estimate.label}` : null,
    booking.customTests ? `Additional Tests: ${booking.customTests}` : null,
    `Fasting Status: ${booking.fastingStatus || 'Not specified'}`,
    booking.prescriptionUrl
      ? `Prescription Uploaded: Yes (${booking.prescriptionExtension || 'File'})`
      : null,
    ``,
    `Date: ${booking.preferredDate || 'To be confirmed'}`,
    `Time Slot: ${booking.timeSlotLabel || booking.timeSlot || 'To be confirmed'}`,
    `Address: ${booking.address}`,
    `Area/Locality: ${booking.locality}`,
    `Landmark: ${booking.landmark}`,
    `Pincode: ${booking.pincode || '721101'}`,
    ``,
    `Preferred Payment Mode: ${booking.paymentMode || 'UPI / Google Pay'}`,
    booking.instructions ? `Instructions: ${booking.instructions}` : null,
  ].filter((line) => line !== null);

  return lines.join('\n');
}

export function getBookingWhatsAppHref(booking, bookingId = '') {
  return buildWhatsAppHref(formatBookingWhatsAppMessage(booking, bookingId));
}

export async function submitHomeCollectionBooking(payload) {
  const data = await requestJson('/api/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  const saved = {
    ok: true,
    mode: 'api_submitted',
    bookingId: data?.bookingId || '',
    lisReferenceId: data?.lisReferenceId || '',
    lisSyncStatus: data?.lisSyncStatus || 'pending',
    booking: data?.booking || payload,
  };

  try {
    sessionStorage.setItem(LAST_BOOKING_STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Ignore storage errors
  }

  return saved;
}

export function formatEnquiryWhatsAppHref(enquiry) {
  const message = [
    `Hello J.M. Health Care, I have a general enquiry.`,
    ``,
    `Name: ${enquiry.name}`,
    `Phone: ${enquiry.phone}`,
    enquiry.email ? `Email: ${enquiry.email}` : null,
    `Message: ${enquiry.message}`,
  ]
    .filter(Boolean)
    .join('\n');

  return buildWhatsAppHref(message);
}

export async function submitEnquiry(enquiry) {
  const data = await requestJson('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify(enquiry),
  });

  return {
    ok: true,
    mode: 'api_submitted',
    enquiryId: data?.enquiryId || '',
  };
}

// ─── Admin Authentication & Dashboard API ─────────────────────────────────
const ADMIN_TOKEN_KEY = 'jm_admin_token';

export function getStoredAdminToken() {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function clearAdminSession() {
  try {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // Ignore
  }
}

async function adminRequestJson(path, options = {}) {
  const token = getStoredAdminToken();
  if (!token) {
    const err = new Error('Please sign in to access the Admin Dashboard.');
    err.status = 401;
    throw err;
  }

  try {
    return await requestJson(path, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });
  } catch (err) {
    if (err.status === 401) {
      clearAdminSession();
    }
    throw err;
  }
}

export async function adminLogin(username, password) {
  const data = await requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });

  if (data?.token) {
    try {
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    } catch {
      // Ignore
    }
  }
  return data;
}

export async function getAdminSession() {
  return adminRequestJson('/api/auth/me');
}

export async function getAdminStats() {
  return adminRequestJson('/api/admin/stats');
}

export async function getAdminBookings({ status = 'all', search = '', limit = 100 } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  if (search && search.trim()) params.set('search', search.trim());
  if (limit) params.set('limit', String(limit));
  const query = params.toString();
  const data = await adminRequestJson(`/api/admin/bookings${query ? `?${query}` : ''}`);
  return Array.isArray(data?.bookings) ? data.bookings : [];
}

export async function updateAdminBookingStatus(id, status) {
  const data = await adminRequestJson(`/api/admin/bookings/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data?.booking;
}

export async function retryBookingLisSync(id) {
  return adminRequestJson(`/api/admin/bookings/${encodeURIComponent(id)}/retry-lis`, {
    method: 'POST',
  });
}

export async function syncTestsFromLisAdmin() {
  return adminRequestJson('/api/tests/sync', {
    method: 'POST',
  });
}

export async function getAdminEnquiries() {
  const data = await adminRequestJson('/api/enquiries');
  return Array.isArray(data?.enquiries) ? data.enquiries : [];
}

export async function updateAdminEnquiryStatus(id, status) {
  const data = await adminRequestJson(`/api/admin/enquiries/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data?.enquiry;
}
