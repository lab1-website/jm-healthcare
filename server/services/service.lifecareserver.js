import { ENV } from '../config/config.env.js';
import { TestItem } from '../models/model.test.js';

export const API_TYPES = {
  GET_TEST_PRICE: 'GET_TEST_PRICE',
  API_GET_PRICING: 'API_GET_PRICING',
  SEND_BOOKING: 'SEND_BOOKING',
};

const REQUEST_TIMEOUT_MS = 15000;

let syncState = {
  lastSyncTime: null,
  status: 'idle',
  totalItems: 0,
  lastMessage: 'Sync scheduler initialized.',
};

let activeSyncPromise = null;

export function isLifeCareConfigured() {
  return Boolean(ENV.LIFECARE_SERVER_URL && ENV.LIFECARE_SERVER_SECRET_KEY);
}

export function getSyncStatus() {
  return {
    ...syncState,
    isLisConfigured: isLifeCareConfigured(),
  };
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function toTitleCase(str) {
  return str
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function cleanCategoryName(deptName, normalizedType) {
  if (normalizedType === 'Package') return 'Packages';
  const raw = String(deptName || '').trim();
  if (!raw || /^[-_.\s]+$/.test(raw) || raw.toUpperCase() === 'N/A') {
    return normalizedType === 'Profile' ? 'Pathology' : 'General Pathology';
  }

  const cleaned = raw
    .replace(/^DEPT\s+/i, '')
    .replace(/\s+TESTS?$/i, '')
    .replace(/\s+TEST$/i, '')
    .trim();

  if (!cleaned || /^[-_.\s]+$/.test(cleaned)) {
    return normalizedType === 'Profile' ? 'Pathology' : 'General Pathology';
  }
  return toTitleCase(cleaned);
}

export function normalizeTestType(rawType, testCode = '') {
  const code = String(testCode || '').trim().toUpperCase();
  const raw = String(rawType || '').trim().toUpperCase();

  if (raw === 'PACKAGE' || raw === 'PKG' || code.startsWith('K')) {
    return { type: 'Package', lisType: 'PKG' };
  }
  if (raw === 'PROFILE' || raw === 'PROF' || code.startsWith('P')) {
    return { type: 'Profile', lisType: 'PROF' };
  }
  if (raw === 'TEMPLATE' || raw === 'TPT' || code.startsWith('TPT')) {
    return { type: 'Template', lisType: 'TEMPLATE' };
  }
  return { type: 'Test', lisType: 'TEST' };
}

export function normalizeLisTestItem(raw) {
  const testCode = String(raw?.TEST_ID ?? raw?.testId ?? raw?.id ?? '').trim();
  const name = decodeHtmlEntities(raw?.TEST_NAME ?? raw?.testName ?? raw?.name ?? '');
  if (!testCode || !name || name === '-') return null;

  const priceRaw = String(raw?.TEST_PRICE ?? raw?.price ?? '0').trim() || '0';
  const parsedPrice = Number.parseFloat(priceRaw);
  const price = Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0;

  const { type, lisType } = normalizeTestType(raw?.Type ?? raw?.type, testCode);
  const deptName = decodeHtmlEntities(raw?.Dept_Name ?? raw?.deptName ?? '');
  const category = cleanCategoryName(deptName, type);
  const status = String(raw?.TEST_STATUS ?? raw?.status ?? 'Active').trim() || 'Active';
  const isActive = status.toLowerCase() !== 'inactive' && status.toLowerCase() !== 'disabled';

  return {
    testCode,
    name,
    price,
    priceRaw: String(priceRaw),
    type,
    lisType,
    deptName,
    category,
    status,
    isActive,
    lastSyncedAt: new Date(),
  };
}

/**
 * Core authenticated caller matching the shared AWS LIS Server endpoint contract.
 * Appends `?api_type=<API_TYPE>` and passes `x-webhook-secret`.
 */
export async function callLifeCareServer(apiType, params = {}) {
  if (!ENV.LIFECARE_SERVER_URL) {
    throw new Error('LIFECARE_SERVER_URL is not configured in server .env');
  }

  const urlObj = new URL(ENV.LIFECARE_SERVER_URL);
  urlObj.searchParams.set('api_type', apiType);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (ENV.LIFECARE_SERVER_SECRET_KEY) {
      headers['x-webhook-secret'] = ENV.LIFECARE_SERVER_SECRET_KEY;
    }

    const response = await fetch(urlObj.toString(), {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let json = null;
    try {
      json = rawText ? JSON.parse(rawText) : {};
    } catch {
      json = { rawResponse: rawText };
    }

    if (!response.ok) {
      const error = new Error(
        `LIS ${apiType} responded HTTP ${response.status}: ${
          json?.message || json?.error || rawText.slice(0, 200)
        }`
      );
      error.status = response.status;
      error.data = json;
      throw error;
    }

    return json;
  } catch (err) {
    if (err.name === 'AbortError') {
      const timeoutErr = new Error(`LIS ${apiType} request timed out after ${REQUEST_TIMEOUT_MS}ms.`);
      timeoutErr.status = 504;
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

function extractTestArray(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.tests)) return res.tests;
  if (Array.isArray(res?.data)) return res.data;
  return null;
}

export async function fetchTestsFromLIS() {
  let response;
  let usedApiType = API_TYPES.GET_TEST_PRICE;

  try {
    response = await callLifeCareServer(API_TYPES.GET_TEST_PRICE, {});
    const primaryList = extractTestArray(response);

    // Match mahamaya: fall back to API_GET_PRICING on AUTH_FAIL or missing list
    if (!response || response.status === 'AUTH_FAIL' || !primaryList) {
      usedApiType = API_TYPES.API_GET_PRICING;
      response = await callLifeCareServer(API_TYPES.API_GET_PRICING, {});
    }
  } catch (primaryErr) {
    console.warn(
      `[lis-sync] ${API_TYPES.GET_TEST_PRICE} failed (${primaryErr.message}). Trying ${API_TYPES.API_GET_PRICING} fallback...`
    );
    usedApiType = API_TYPES.API_GET_PRICING;
    response = await callLifeCareServer(API_TYPES.API_GET_PRICING, {});
  }

  const items = extractTestArray(response) || [];
  return { items, usedApiType, rawStatus: response?.status };
}

export async function syncTestsCatalog() {
  if (activeSyncPromise) {
    return activeSyncPromise;
  }

  activeSyncPromise = (async () => {
    if (!ENV.LIFECARE_SERVER_URL) {
      return {
        skipped: true,
        reason: 'LIFECARE_SERVER_URL is not configured',
        syncedCount: 0,
      };
    }

    syncState.status = 'syncing';
    const startedAt = Date.now();

    try {
      const { items, usedApiType, rawStatus } = await fetchTestsFromLIS();
      const normalized = items.map(normalizeLisTestItem).filter(Boolean);

      if (normalized.length === 0) {
        const msg = `LIS ${usedApiType} returned 0 valid items (status: ${rawStatus || 'empty'}).`;
        syncState.status = 'warning';
        syncState.lastMessage = msg;
        console.warn(`[lis-sync] ${msg}`);
        return {
          skipped: false,
          usedApiType,
          receivedCount: items.length,
          syncedCount: 0,
          deactivatedCount: 0,
          durationMs: Date.now() - startedAt,
        };
      }

      const operations = normalized.map((item) => ({
        updateOne: {
          filter: { testCode: item.testCode },
          update: { $set: item },
          upsert: true,
        },
      }));

      await TestItem.bulkWrite(operations, { ordered: false });

      const activeCodes = normalized.map((item) => item.testCode);
      const deactivateResult = await TestItem.updateMany(
        { testCode: { $nin: activeCodes }, isActive: true },
        { $set: { isActive: false, status: 'Inactive', lastSyncedAt: new Date() } }
      );

      const summary = {
        skipped: false,
        usedApiType,
        receivedCount: items.length,
        syncedCount: normalized.length,
        deactivatedCount: deactivateResult.modifiedCount || 0,
        durationMs: Date.now() - startedAt,
      };

      syncState = {
        lastSyncTime: new Date(),
        status: 'success',
        totalItems: normalized.length,
        lastMessage: `Synced ${normalized.length} active test(s) & packages via ${usedApiType}.`,
      };

      console.log(
        `[lis-sync] Completed via ${usedApiType}: ${summary.syncedCount} upserted, ${summary.deactivatedCount} deactivated (${summary.durationMs} ms)`
      );
      return summary;
    } catch (err) {
      syncState.status = 'error';
      syncState.lastMessage = `Sync failed: ${err.message}`;
      throw err;
    } finally {
      activeSyncPromise = null;
    }
  })();

  return activeSyncPromise;
}

/**
 * Sends a newly created booking to the Main LIS Server via SEND_BOOKING.
 * Exact contract preserved from mahamaya's LIS gateway.
 */
export async function sendBookingToLIS(booking) {
  if (!ENV.LIFECARE_SERVER_URL) {
    return {
      status: 'skipped',
      lisReferenceId: '',
      error: 'LIFECARE_SERVER_URL is not configured',
    };
  }

  const structuredTests = Array.isArray(booking.testsRequested)
    ? booking.testsRequested.filter((t) => t && t.name)
    : [];

  const testsPayload =
    structuredTests.length > 0
      ? structuredTests.map((t) => ({
          testId: String(t.testCode || t.id || ''),
          name: String(t.name),
          price: String(t.price ?? 0),
        }))
      : '';

  const addressParts = [
    booking.address,
    booking.locality,
    booking.landmark ? `Landmark: ${booking.landmark}` : '',
    booking.city,
    booking.pincode ? `PIN-${booking.pincode}` : '',
  ].filter(Boolean);

  const noteParts = [
    `Booking ID: ${booking.bookingId}`,
    booking.collectionType ? `Type: ${booking.collectionType}` : '',
    booking.preferredDate ? `Date: ${booking.preferredDate}` : '',
    booking.timeSlotLabel || booking.timeSlot
      ? `Slot: ${booking.timeSlotLabel || booking.timeSlot}`
      : '',
    booking.fastingStatus ? `Fasting: ${booking.fastingStatus}` : '',
    booking.paymentMode ? `Payment: ${booking.paymentMode}` : '',
    booking.customTests ? `Custom Tests: ${booking.customTests}` : '',
    booking.instructions || '',
  ].filter(Boolean);

  const payload = {
    bookingId: booking.bookingId,
    patientName: booking.fullName,
    mobile: booking.phone,
    mobile2: booking.mobile2 || '',
    email: booking.email || '',
    address: addressParts.join(', '),
    notes: noteParts.join(' | '),
    tests: testsPayload,
    totalAmount: String(booking.totalPrice ?? 0),
    prescriptionUrl: booking.prescriptionUrl || '',
    prescriptionExtension: booking.prescriptionExtension || '',
  };

  try {
    const response = await callLifeCareServer(API_TYPES.SEND_BOOKING, payload);
    const lisReferenceId = String(
      response?.bookingId || response?.data?.bookingId || ''
    ).trim();

    return {
      status: 'synced',
      lisReferenceId,
      error: '',
      response,
    };
  } catch (err) {
    console.error(`[lis-booking] SEND_BOOKING failed for ${booking.bookingId}:`, err.message);
    return {
      status: 'failed',
      lisReferenceId: '',
      error: err.message,
    };
  }
}
