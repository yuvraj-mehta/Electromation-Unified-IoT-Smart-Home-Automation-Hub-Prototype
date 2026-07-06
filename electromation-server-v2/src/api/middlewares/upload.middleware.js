/**
 * api/middlewares/upload.middleware.js
 *
 * Multer configuration for profile picture uploads.
 * QUALITY-5 FIX: Uses shared UPLOADS_DIR from config/paths.js
 */

import multer from 'multer';
import path from 'path';
import { UPLOADS_DIR } from '../../config/paths.js';
import { ValidationError } from '../../utils/errors.js';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext      = path.extname(file.originalname).toLowerCase();
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, filename);
  },
});

/**
 * Filters incoming files to ensure only allowed image MIME types and extensions are uploaded.
 * Passes a ValidationError to the callback if verification fails.
 * @param {import('express').Request} _req - The Express request object.
 * @param {object} file - The file object being uploaded.
 * @param {string} file.originalname - The original file name.
 * @param {string} file.mimetype - The reported MIME type of the file.
 * @param {function} cb - Multer callback to allow or reject the upload: `(error, acceptFile) => void`.
 * @returns {void}
 */
function fileFilter(_req, file, cb) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowed.includes(file.mimetype) || !allowedExtensions.has(ext)) {
    cb(new ValidationError('Only JPEG, PNG, WebP, or GIF images are allowed'));
    return;
  }
  cb(null, true);
}

export const uploadPicture = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
}).single('picture');
