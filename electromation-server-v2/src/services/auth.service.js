import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { safeUser } from '../utils/safeUser.js';
import { signAccessToken, signRefreshToken, verifyToken } from '../utils/jwt.js';
import {
  AuthError, ConflictError, NotFoundError, ValidationError,
} from '../utils/errors.js';
import * as AuthRepository from '../repositories/auth.repository.js';

const SALT_ROUNDS = 10;

// ─── Setup check ────────────────────────────────────────────────────────────

/**
 * Checks whether setup/onboarding is required by checking if there are no registered users.
 * @returns {Promise<boolean>} True if setup is required (no users exist), false otherwise.
 */
export async function isSetupRequired() {
  return (await AuthRepository.countUsers()) === 0;
}

// ─── Signup ────────────────────────────────────────────────────────────────

/**
 * Registers the initial administrator account and creates an active session.
 * Throws ValidationError if required fields are missing, and ConflictError if setup is already complete or email is taken.
 * @param {object} params - The signup request data.
 * @param {string} params.firstname - User's first name.
 * @param {string} [params.lastname] - User's last name.
 * @param {string} params.email - User's primary email address.
 * @param {string} params.password - User's plain text password.
 * @param {string} [params.language='en'] - User's preferred system language interface.
 * @param {string|null} userAgent - The User-Agent string from the client request.
 * @returns {Promise<object>} Object containing sanitized user profile and fresh JWT access/refresh token pair.
 * @throws {ValidationError} If required registration parameters are missing.
 * @throws {ConflictError} If onboarding is closed or email is already registered.
 */
export async function signup({ firstname, lastname, email, password, language = 'en' }, userAgent) {
  if (!firstname || !email || !password) {
    throw new ValidationError('firstname, email, and password are required');
  }

  if (!(await isSetupRequired())) {
    throw new ConflictError('Signup is closed after the first admin account is created');
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (await AuthRepository.findUserByEmail(normalizedEmail)) {
    throw new ConflictError('Email is already registered');
  }

  const now          = new Date().toISOString();
  const id           = uuidv4();
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  await AuthRepository.insertUser(id, firstname, lastname ?? null, normalizedEmail, passwordHash, language, now, now);

  const user   = await AuthRepository.findUserById(id);
  const tokens = await _createSession(user.id, user.role, userAgent);

  return { ...safeUser(user), ...tokens };
}

// ─── Login ─────────────────────────────────────────────────────────────────

/**
 * Authenticates a user by email and password, creating an active session.
 * @param {object} params - Login parameters.
 * @param {string} params.email - The user's email.
 * @param {string} params.password - The user's plain text password.
 * @param {string|null} userAgent - User-Agent string of the client.
 * @returns {Promise<object>} Object containing sanitized user profile and JWT token pair.
 * @throws {ValidationError} If email or password is not provided.
 * @throws {AuthError} If credentials do not match or user is not found.
 */
export async function login({ email, password }, userAgent) {
  if (!email || !password) throw new ValidationError('email and password are required');

  const user = await AuthRepository.findUserByEmail(email.toLowerCase().trim());
  if (!user) throw new AuthError('Invalid email or password');

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new AuthError('Invalid email or password');

  const tokens = await _createSession(user.id, user.role, userAgent);
  return { ...safeUser(user), ...tokens };
}

// ─── Refresh token ─────────────────────────────────────────────────────────

/**
 * Rotates a refresh token: revokes the old session, and generates a new access/refresh token pair.
 * Performs linear scans to match bcrypt hashes in active sessions.
 * @param {string} rawRefreshToken - The raw refresh token JWT from client.
 * @returns {Promise<object>} Object containing the new access and refresh tokens.
 * @throws {ValidationError} If no refresh token is provided.
 * @throws {AuthError} If token is invalid, expired, revoked, or unrecognized.
 * @throws {NotFoundError} If the user associated with the token is not found in database.
 */
export async function refreshToken(rawRefreshToken) {
  if (!rawRefreshToken) throw new ValidationError('refresh_token is required');

  let payload;
  try {
    payload = verifyToken(rawRefreshToken);
  } catch {
    throw new AuthError('Invalid or expired refresh token');
  }

  if (!payload.sessionId) {
    throw new AuthError('Invalid or expired refresh token');
  }

  const matchedSession = await AuthRepository.findSessionById(payload.sessionId);

  if (!matchedSession || matchedSession.revoked === 1) {
    throw new AuthError('Refresh token not recognised or already revoked');
  }

  const isValid = await bcrypt.compare(rawRefreshToken, matchedSession.refresh_token_hash);
  if (!isValid) throw new AuthError('Refresh token not recognised or already revoked');

  if (new Date(matchedSession.expires_at) < new Date()) {
    throw new AuthError('Refresh token expired. Please log in again.');
  }

  const user = await AuthRepository.findUserById(payload.userId);
  if (!user) throw new NotFoundError('User not found');

  // Rotate: revoke old session, mint new pair
  await AuthRepository.revokeSession(matchedSession.id);
  return await _createSession(user.id, user.role, matchedSession.user_agent);
}

// ─── Logout (revoke current session) ──────────────────────────────────────

/**
 * Revokes a specific session by ID for a user.
 * @param {string} sessionId - The session ID.
 * @param {string} userId - The owner of the session.
 * @returns {Promise<boolean>} True if the session was successfully revoked, false otherwise.
 */
export async function revokeSession(sessionId, userId) {
  const result = await AuthRepository.revokeSessionByIdAndUser(sessionId, userId);
  return result.count > 0;
}

/**
 * Revokes all other sessions of a user except the current one.
 * @param {string} userId - The user ID.
 * @param {string} currentSessionId - The ID of the session to preserve.
 * @returns {Promise<number>} The count of revoked sessions.
 */
export async function revokeOtherSessions(userId, currentSessionId) {
  const result = await AuthRepository.revokeOtherSessions(userId, currentSessionId);
  return result.count;
}

/**
 * Validates if a session is currently active and has not expired or been revoked.
 * @param {object} params - Session validation parameters.
 * @param {string} params.userId - The user ID.
 * @param {string} params.sessionId - The session ID.
 * @returns {Promise<boolean>} True if the session exists, is active, and is valid, false otherwise.
 */
export async function isAccessSessionActive({ userId, sessionId }) {
  if (!userId || !sessionId) return false;
  const active = await AuthRepository.isActiveSession(sessionId, userId, new Date().toISOString());
  return Boolean(active);
}

// ─── List active sessions ──────────────────────────────────────────────────

/**
 * Lists all active and inactive sessions stored for a user.
 * @param {string} userId - The user ID.
 * @returns {Promise<Array<object>>} List of session objects.
 */
export async function listSessions(userId) {
  return await AuthRepository.listSessions(userId);
}

// ─── Private: create session + return token pair ───────────────────────────

/**
 * Subroutine to generate and store a new user session.
 * Purges stale sessions of the user from the database beforehand.
 * @private
 * @param {string} userId - The user ID.
 * @param {string} role - The user's role (e.g. 'admin').
 * @param {string|null} [userAgent=null] - Client browser user agent description.
 * @returns {Promise<object>} Object containing access_token and refresh_token.
 */
async function _createSession(userId, role, userAgent = null) {
  const sessionId   = uuidv4();
  const accessToken = signAccessToken({ userId, role, sessionId });
  const refreshTkn  = signRefreshToken({ userId, sessionId });
  const now         = new Date().toISOString();

  // Store bcrypt hash of refresh token — raw value never persisted
  const tokenHash = await bcrypt.hash(refreshTkn, SALT_ROUNDS);

  const expiresAt = new Date();
  expiresAt.setFullYear(expiresAt.getFullYear() + 1);

  // NEW-1/NEW-2: purge revoked/expired sessions before creating a new one
  // Keeps the sessions table lean and prevents O(n) bcrypt scan during refresh
  await AuthRepository.purgeStaleSessions(userId, now);

  await AuthRepository.insertSession(sessionId, userId, tokenHash, userAgent, expiresAt.toISOString(), now);

  return { access_token: accessToken, refresh_token: refreshTkn };
}
