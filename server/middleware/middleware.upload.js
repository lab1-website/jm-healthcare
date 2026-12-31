import multer from 'multer';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  const mime = String(file.mimetype || '').toLowerCase();
  if (mime.startsWith('image/') || mime === 'application/pdf') {
    return cb(null, true);
  }
  const err = new Error('Only image files (JPG, PNG, WEBP) or PDF prescriptions are allowed.');
  err.statusCode = 400;
  return cb(err, false);
}

export const uploadPrescriptionMiddleware = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter,
}).single('prescription');
