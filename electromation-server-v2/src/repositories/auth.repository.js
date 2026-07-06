import db from '../config/db.js';

const stmtUserCount    = db.prepare('SELECT COUNT(*) as cnt FROM users');
const stmtUserByEmail  = db.prepare('SELECT * FROM users WHERE email = ?');
const stmtUserById     = db.prepare('SELECT * FROM users WHERE id = ?');
const stmtInsertUser   = db.prepare(`
  INSERT INTO users (id, firstname, lastname, email, password_hash, role, language, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, 'admin', ?, ?, ?)
`);
const stmtSessionsByUser  = db.prepare('SELECT * FROM sessions WHERE user_id = ? AND revoked = 0');
const stmtRevokeSession   = db.prepare('UPDATE sessions SET revoked = 1 WHERE id = ?');
const stmtRevokeByIdUser  = db.prepare('UPDATE sessions SET revoked = 1 WHERE id = ? AND user_id = ?');
const stmtInsertSession   = db.prepare(`
  INSERT INTO sessions (id, user_id, refresh_token_hash, user_agent, expires_at, created_at)
  VALUES (?, ?, ?, ?, ?, ?)
`);
const stmtPurgeStaleSessions = db.prepare(`
  DELETE FROM sessions
  WHERE user_id = ? AND (revoked = 1 OR expires_at < ?)
`);
const stmtListSessions = db.prepare(`
  SELECT id, scope, user_agent, expires_at, created_at, revoked
  FROM sessions
  WHERE user_id = ?
  ORDER BY created_at DESC
`);
const stmtActiveSession = db.prepare(`
  SELECT id
  FROM sessions
  WHERE id = ? AND user_id = ? AND revoked = 0 AND expires_at > ?
`);
const stmtRevokeOtherSessions = db.prepare(`
  UPDATE sessions
  SET revoked = 1
  WHERE user_id = ? AND id != ? AND revoked = 0
`);
const stmtUserExists = db.prepare('SELECT id FROM users WHERE id = ?');

export const countUsers = () => stmtUserCount.get().cnt;
export const findUserByEmail = (email) => stmtUserByEmail.get(email);
export const findUserById = (id) => stmtUserById.get(id);
export const insertUser = (id, firstname, lastname, email, passwordHash, language, createdAt, updatedAt) =>
  stmtInsertUser.run(id, firstname, lastname, email, passwordHash, language, createdAt, updatedAt);
export const findSessionsByUser = (userId) => stmtSessionsByUser.all(userId);
export const revokeSession = (sessionId) => stmtRevokeSession.run(sessionId);
export const revokeSessionByIdAndUser = (sessionId, userId) => stmtRevokeByIdUser.run(sessionId, userId);
export const insertSession = (sessionId, userId, tokenHash, userAgent, expiresAt, createdAt) =>
  stmtInsertSession.run(sessionId, userId, tokenHash, userAgent, expiresAt, createdAt);
export const purgeStaleSessions = (userId, time) => stmtPurgeStaleSessions.run(userId, time);
export const listSessions = (userId) => stmtListSessions.all(userId);
export const findActiveSession = (sessionId, userId, time) => stmtActiveSession.get(sessionId, userId, time);
export const revokeOtherSessions = (userId, currentSessionId) => stmtRevokeOtherSessions.run(userId, currentSessionId);
export const findUserExists = (id) => stmtUserExists.get(id);
