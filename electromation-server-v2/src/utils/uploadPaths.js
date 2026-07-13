import fs from 'fs';
import path from 'path';
import { UPLOADS_DIR } from '../config/paths.js';
import { ValidationError } from './errors.js';

const SAFE_UPLOAD_NAME = /^[0-9]+-[0-9]+\.(jpg|jpeg|png|webp|gif)$/i;
const MIME_BY_EXTENSION = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

/**
 * Validates that a given filename is safe for file operations (no path traversal, alphanumeric name structure).
 * Throws a ValidationError if the validation fails.
 * @param {string} filename - The name of the file to check.
 * @returns {string} The validated, safe filename.
 * @throws {ValidationError} If the filename contains forbidden characters, parent directory traversal, or mismatching pattern.
 */
export function assertSafeUploadFilename(filename) {
  if (!filename || typeof filename !== 'string') {
    throw new ValidationError('Invalid upload filename');
  }
  if (filename !== path.basename(filename) || filename.includes('..') || !SAFE_UPLOAD_NAME.test(filename)) {
    throw new ValidationError('Invalid upload filename');
  }
  return filename;
}

/**
 * Resolves a safe filename to its absolute path within the designated uploads directory.
 * @param {string} filename - The filename to resolve.
 * @returns {string} The absolute path of the resolved file.
 * @throws {ValidationError} If the path resolution points outside the root uploads directory.
 */
export function resolveUploadFile(filename) {
  const safeName = assertSafeUploadFilename(filename);
  const resolved = path.resolve(UPLOADS_DIR, safeName);
  const uploadRoot = `${path.resolve(UPLOADS_DIR)}${path.sep}`;
  if (!resolved.startsWith(uploadRoot)) {
    throw new ValidationError('Invalid upload filename');
  }
  return resolved;
}

/**
 * Removes an uploaded file from disk if it exists.
 * @param {string} filename - The filename of the upload to delete.
 * @returns {void}
 */
export function removeUploadFileIfPresent(filename) {
  const filePath = resolveUploadFile(filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

/**
 * Detects the MIME type of an image buffer based on its magic number header bytes.
 * Supports JPEG, PNG, GIF, and WEBP formats.
 * @param {Buffer} buffer - The image byte buffer.
 * @returns {string|null} The detected MIME type (e.g. 'image/png'), or null if unrecognized.
 */
function detectImageMime(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer.length >= 8
    && buffer[0] === 0x89
    && buffer[1] === 0x50
    && buffer[2] === 0x4e
    && buffer[3] === 0x47
    && buffer[4] === 0x0d
    && buffer[5] === 0x0a
    && buffer[6] === 0x1a
    && buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (buffer.length >= 6 && (buffer.toString('ascii', 0, 6) === 'GIF87a' || buffer.toString('ascii', 0, 6) === 'GIF89a')) {
    return 'image/gif';
  }
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  return null;
}

/**
 * Validates that the uploaded file's content matches its extension and claimed MIME type.
 * Reads the start of the file to confirm its magic number signature.
 * @param {object} file - The uploaded file object (typically from Multer).
 * @param {string} file.filename - The saved filename on disk.
 * @param {string} file.mimetype - The reported HTTP mimetype.
 * @returns {void}
 * @throws {ValidationError} If the file magic number does not match its extension or the reported mimetype.
 */
export async function validateUploadedImage(file) {
  const filePath = resolveUploadFile(file.filename);
  const ext = path.extname(file.filename).toLowerCase();
  const expectedMime = MIME_BY_EXTENSION[ext];
  
  const handle = await fs.promises.open(filePath, 'r');
  const header = Buffer.alloc(16);
  await handle.read(header, 0, 16, 0);
  await handle.close();
  
  const detectedMime = detectImageMime(header);

  if (!expectedMime || !detectedMime || expectedMime !== detectedMime || file.mimetype !== detectedMime) {
    throw new ValidationError('Uploaded file content does not match an allowed image type');
  }
}
