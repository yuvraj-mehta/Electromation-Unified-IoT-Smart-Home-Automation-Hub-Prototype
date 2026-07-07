import { verifyToken } from '../utils/jwt.js';
import { AuthError } from '../utils/errors.js';
import { isAccessSessionActive } from '../services/auth.service.js';
import { findUserExists } from '../repositories/auth.repository.js';

export default async function authMiddleware(req, res, next) {
  const header = req.headers['authorization'];
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AuthError('Authorization header missing or malformed'));
  }

  const token = header.slice(7);
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return next(new AuthError('Invalid or expired access token'));
  }

  // Hardening: Verify the user and backing session still exist.
  const user = await findUserExists(payload.userId);
  if (!user) {
    return next(new AuthError('User no longer exists. Please log in again.'));
  }
  if (!(await isAccessSessionActive(payload))) {
    return next(new AuthError('Session expired or revoked. Please log in again.'));
  }

  req.user = payload;
  next();
}
