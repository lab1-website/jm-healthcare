import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/config.env.js';

export function safeCompare(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

function verifyAdminJwt(req) {
  if (!ENV.JWT_SECRET) return null;
  const token = extractBearerToken(req);
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    if (decoded && decoded.role === 'admin') {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}

export function requireAdminAuth(req, res, next) {
  if (!ENV.JWT_SECRET) {
    return res.status(503).json({
      success: false,
      message: 'Admin authentication is not configured on the server.',
    });
  }
  const admin = verifyAdminJwt(req);
  if (!admin) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: valid admin JWT required.',
    });
  }
  req.admin = admin;
  return next();
}

/**
 * Matches your existing lab contract:
 * - If BOOKING_API_KEY is set in .env, caller must pass x-api-key or Authorization: Bearer <key>
 *   (or a valid Admin JWT).
 * - If BOOKING_API_KEY is empty, external pulls are allowed (with startup warning logged).
 */
export function isAuthorizedExternalFetch(req) {
  if (verifyAdminJwt(req)) {
    return true;
  }
  if (!ENV.BOOKING_API_KEY) {
    return true;
  }

  const apiKeyHeader = req.headers['x-api-key'];
  if (apiKeyHeader && safeCompare(apiKeyHeader, ENV.BOOKING_API_KEY)) {
    return true;
  }

  const bearerToken = extractBearerToken(req);
  if (bearerToken && safeCompare(bearerToken, ENV.BOOKING_API_KEY)) {
    return true;
  }

  return false;
}

export function requireExternalFetchAuth(req, res, next) {
  if (!isAuthorizedExternalFetch(req)) {
    return res.status(401).json({
      STATUS: 'ERROR',
      success: false,
      message: 'Unauthorized: valid x-api-key or Bearer token required.',
    });
  }
  return next();
}
