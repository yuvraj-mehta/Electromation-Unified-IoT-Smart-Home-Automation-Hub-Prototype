/**
 * utils/bcrypt.js
 * Thin wrappers around bcryptjs for password and token hashing.
 */

import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

/**
 * Hashes a plain text password or token.
 * @param {string} plain - The plain text string to hash.
 * @returns {Promise<string>} A promise that resolves to the hashed string.
 */
export async function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

/**
 * Compares a plain text string against a hash.
 * @param {string} plain - The plain text string to check.
 * @param {string} hash - The bcrypt hash to compare against.
 * @returns {Promise<boolean>} A promise that resolves to true if they match, or false otherwise.
 */
export async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}
