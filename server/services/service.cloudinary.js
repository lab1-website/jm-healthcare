import { v2 as cloudinary } from 'cloudinary';
import path from 'path';
import { ENV } from '../config/config.env.js';

const hasCloudinaryConfig = Boolean(
  ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_API_KEY && ENV.CLOUDINARY_API_SECRET
);

if (hasCloudinaryConfig) {
  cloudinary.config({
    cloud_name: ENV.CLOUDINARY_CLOUD_NAME,
    api_key: ENV.CLOUDINARY_API_KEY,
    api_secret: ENV.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function extractPrescriptionExtension(mimetype = '', originalname = '') {
  const mime = String(mimetype).toLowerCase();
  if (mime === 'application/pdf') return 'PDF';
  if (mime === 'image/png') return 'PNG';
  if (mime === 'image/webp') return 'WEBP';
  if (mime === 'image/jpeg' || mime === 'image/jpg') return 'JPG';
  if (mime === 'image/gif') return 'GIF';

  const ext = path.extname(originalname || '').replace('.', '').toUpperCase();
  return ext || 'JPG';
}

/**
 * Uploads a prescription buffer to Cloudinary (`resource_type: 'auto'`).
 * Falls back cleanly to a Base64 data URI if Cloudinary is not configured or fails.
 */
export async function uploadPrescriptionBuffer(buffer, mimetype, originalname) {
  const prescriptionExtension = extractPrescriptionExtension(mimetype, originalname);

  const fallbackToBase64 = () => ({
    prescriptionUrl: `data:${mimetype || 'application/octet-stream'};base64,${buffer.toString(
      'base64'
    )}`,
    prescriptionExtension,
    storage: 'base64',
  });

  if (!hasCloudinaryConfig) {
    return fallbackToBase64();
  }

  try {
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: ENV.CLOUDINARY_FOLDER,
          resource_type: 'auto',
          use_filename: false,
          unique_filename: true,
        },
        (error, uploaded) => {
          if (error) return reject(error);
          return resolve(uploaded);
        }
      );
      uploadStream.end(buffer);
    });

    const resolvedExt = result?.format
      ? String(result.format).toUpperCase()
      : prescriptionExtension;

    return {
      prescriptionUrl: result.secure_url || result.url,
      prescriptionExtension: resolvedExt,
      storage: 'cloudinary',
    };
  } catch (err) {
    console.warn(
      `[cloudinary] Upload failed (${err.message}); falling back to Base64 data URI.`
    );
    return fallbackToBase64();
  }
}
