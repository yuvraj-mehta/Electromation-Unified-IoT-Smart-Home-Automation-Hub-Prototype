import db from '../config/db.js';

const stmtUserById         = db.prepare('SELECT * FROM users WHERE id = ?');
const stmtUserPictureById  = db.prepare('SELECT profile_picture FROM users WHERE id = ?');
const stmtUserEmailsById   = db.prepare('SELECT secondary_emails FROM users WHERE id = ?');
const stmtUpdateProfile    = db.prepare(`
  UPDATE users SET firstname = ?, lastname = ?, language = ?, birthdate = ?, updated_at = ? WHERE id = ?
`);
const stmtUpdatePassword   = db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?');
const stmtUpdatePicture    = db.prepare('UPDATE users SET profile_picture = ?, updated_at = ? WHERE id = ?');
const stmtUpdateEmails     = db.prepare('UPDATE users SET secondary_emails = ?, updated_at = ? WHERE id = ?');

export const findById = (id) => stmtUserById.get(id);
export const findPictureById = (id) => stmtUserPictureById.get(id);
export const findEmailsById = (id) => stmtUserEmailsById.get(id);
export const updateProfile = (firstname, lastname, language, birthdate, updatedAt, id) =>
  stmtUpdateProfile.run(firstname, lastname, language, birthdate, updatedAt, id);
export const updatePassword = (hash, updatedAt, id) =>
  stmtUpdatePassword.run(hash, updatedAt, id);
export const updatePicture = (picture, updatedAt, id) =>
  stmtUpdatePicture.run(picture, updatedAt, id);
export const updateEmails = (emailsJson, updatedAt, id) =>
  stmtUpdateEmails.run(emailsJson, updatedAt, id);
