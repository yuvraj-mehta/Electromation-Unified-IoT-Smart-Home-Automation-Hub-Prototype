/**
 * utils/safeUser.js
 * Strips sensitive fields before sending a user row to the client.
 * Shared by auth.service.js and user.service.js.
 * @param {object} row - The raw database user record.
 * @returns {object} The safe user object with sensitive fields removed.
 */

export function safeUser(row) {
  const { password_hash, ...rest } = row;
  try {
    rest.secondary_emails = JSON.parse(rest.secondary_emails || '[]');
  } catch {
    rest.secondary_emails = [];
  }
  return rest;
}
