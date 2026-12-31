import multer from 'multer';
import { ENV } from '../config/config.env.js';

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Prescription file must be 10 MB or smaller.',
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed.',
    });
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      details: Object.values(err.errors || {}).map((e) => e.message),
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid identifier format.',
    });
  }

  const statusCode = Number(err?.statusCode || err?.status) || 500;
  if (statusCode >= 500) {
    console.error('[server-error]', err);
  }

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && ENV.NODE_ENV === 'production'
        ? 'Internal server error.'
        : err?.message || 'Unexpected error occurred.',
  });
}
