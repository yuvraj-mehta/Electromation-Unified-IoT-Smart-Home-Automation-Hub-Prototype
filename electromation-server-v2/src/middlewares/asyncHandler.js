/**
 * Wraps an asynchronous Express middleware/controller function to catch any rejected promises 
 * and pass them to the Express error handler middleware automatically.
 * @param {function} fn - The asynchronous middleware function to wrap: `(req, res, next) => Promise<any>`.
 * @returns {function} An Express middleware function: `(req, res, next) => void`.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
