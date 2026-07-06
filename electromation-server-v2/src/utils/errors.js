/**
 * utils/errors.js
 * Custom HTTP error classes. The global error middleware uses instanceof
 * checks to map these to the right HTTP status codes.
 */

/**
 * Base custom error class for the application.
 * @extends Error
 */
export class AppError extends Error {
  /**
   * Creates an instance of AppError.
   * @param {string} message - The error message.
   * @param {number} [statusCode=500] - The HTTP status code.
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
  }
}

/**
 * Authentication error (HTTP 401).
 * @extends AppError
 */
export class AuthError extends AppError {
  /**
   * Creates an instance of AuthError.
   * @param {string} [message='Unauthorized'] - The error message.
   */
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

/**
 * Forbidden error (HTTP 403).
 * @extends AppError
 */
export class ForbiddenError extends AppError {
  /**
   * Creates an instance of ForbiddenError.
   * @param {string} [message='Forbidden'] - The error message.
   */
  constructor(message = 'Forbidden') {
    super(message, 403);
  }
}

/**
 * Resource not found error (HTTP 404).
 * @extends AppError
 */
export class NotFoundError extends AppError {
  /**
   * Creates an instance of NotFoundError.
   * @param {string} [message='Not found'] - The error message.
   */
  constructor(message = 'Not found') {
    super(message, 404);
  }
}

/**
 * Resource conflict error (HTTP 409).
 * @extends AppError
 */
export class ConflictError extends AppError {
  /**
   * Creates an instance of ConflictError.
   * @param {string} [message='Conflict'] - The error message.
   */
  constructor(message = 'Conflict') {
    super(message, 409);
  }
}

/**
 * Validation error (HTTP 400).
 * @extends AppError
 */
export class ValidationError extends AppError {
  /**
   * Creates an instance of ValidationError.
   * @param {string} [message='Invalid request data'] - The error message.
   */
  constructor(message = 'Invalid request data') {
    super(message, 400);
  }
}
