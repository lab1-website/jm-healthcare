import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (raw) => {
  if (!raw || !raw.trim()) return [];
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const ENV = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jm_healthcare',
  CORS_ORIGINS: parseOrigins(process.env.CORS_ORIGIN),

  LIFECARE_SERVER_URL: (
    process.env.LIFECARE_SERVER_URL ||
    process.env.LIS_BASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, ''),
  LIFECARE_SERVER_SECRET_KEY: (
    process.env.LIFECARE_SERVER_SECRET_KEY ||
    process.env.LIS_API_KEY ||
    ''
  ).trim(),
  BOOKING_API_KEY: (process.env.BOOKING_API_KEY || '').trim(),

  LAB_COLLECTION_CENTER:
    (process.env.LAB_COLLECTION_CENTER || '').trim() || 'J.M. Health Care (Midnapore)',
  LAB_BRANCH_ID: (process.env.LAB_BRANCH_ID || '0').trim(),

  ENABLE_AUTO_SYNC: process.env.ENABLE_AUTO_SYNC !== 'false',
  SYNC_CRON: (process.env.SYNC_CRON || '0 0 * * *').trim(),

  ADMIN_USERNAME: (process.env.ADMIN_USERNAME || 'admin').trim(),
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
  JWT_SECRET: process.env.JWT_SECRET || '',

  CLOUDINARY_CLOUD_NAME: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
  CLOUDINARY_API_KEY: (process.env.CLOUDINARY_API_KEY || '').trim(),
  CLOUDINARY_API_SECRET: (process.env.CLOUDINARY_API_SECRET || '').trim(),
  CLOUDINARY_FOLDER:
    (process.env.CLOUDINARY_FOLDER || 'jmhealthcare/prescriptions').trim(),
};

export function logConfigWarnings() {
  if (!ENV.LIFECARE_SERVER_URL) {
    console.warn(
      '[config] LIFECARE_SERVER_URL is not set. LIS test sync and SEND_BOOKING forwarding will be skipped until configured.'
    );
  }
  if (!ENV.BOOKING_API_KEY) {
    console.warn(
      '[security] WARNING: BOOKING_API_KEY is empty. External LIS pull endpoints (/api/bookings, /api/public/bookings) are currently accessible without a key. Set BOOKING_API_KEY in production to protect patient data!'
    );
  }
  if (!ENV.JWT_SECRET) {
    console.warn(
      '[security] WARNING: JWT_SECRET is empty. Admin login (/api/auth/login) and JWT-protected routes are disabled until set.'
    );
  }
  if (!ENV.ADMIN_PASSWORD) {
    console.warn(
      '[security] WARNING: ADMIN_PASSWORD is empty. Admin login (/api/auth/login) is disabled until set.'
    );
  }
  if (!ENV.CLOUDINARY_CLOUD_NAME || !ENV.CLOUDINARY_API_KEY || !ENV.CLOUDINARY_API_SECRET) {
    console.info(
      '[config] Cloudinary credentials not fully set — prescription uploads will fall back to Base64 data URIs.'
    );
  }
}
