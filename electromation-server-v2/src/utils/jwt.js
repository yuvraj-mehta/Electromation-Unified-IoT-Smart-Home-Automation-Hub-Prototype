/**
 * utils/jwt.js
 *
 * Helpers to sign and verify JSON Web Tokens.
 * BUG-1 FIX: Secret is read lazily (inside the function) so it is always
 * resolved after dotenv has loaded — module-level capture can be undefined
 * with ES module hoisting.
 */

import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_ACCESS_EXPIRES_IN, JWT_REFRESH_EXPIRES_IN } from '../config/env.js';

/**
 * Resolves the JWT secret lazily.
 * @returns {string} The JWT secret key.
 */
function getSecret() {
  const secret = JWT_SECRET;
  if (!secret) throw new Error('[JWT] JWT_SECRET environment variable is not set');
  return secret;
}

/**
 * Sign a short-lived access token.
 * Payload should include at minimum: { userId, role, sessionId }
 * @param {object} payload - The token payload.
 * @returns {string} The signed access token JWT.
 */
export function signAccessToken(payload) {
  return jwt.sign(payload, getSecret(), {
    expiresIn: JWT_ACCESS_EXPIRES_IN,
  });
}

/**
 * Sign a long-lived refresh token.
 * Only contains userId so it can be rotated cheaply.
 * @param {object} payload - The token payload.
 * @returns {string} The signed refresh token JWT.
 */
export function signRefreshToken(payload) {
  return jwt.sign(payload, getSecret(), {
    expiresIn: JWT_REFRESH_EXPIRES_IN,
  });
}

/**
 * Verify any JWT signed by this server.
 * Throws jwt.JsonWebTokenError or jwt.TokenExpiredError if invalid.
 * @param {string} token - The raw JWT token to verify.
 * @returns {object} The decoded token payload.
 */
export function verifyToken(token) {
  return jwt.verify(token, getSecret());
}
