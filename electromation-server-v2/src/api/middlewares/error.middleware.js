/**
 * api/middlewares/error.middleware.js
 *
 * Global error handler. Must be registered LAST in Express (4 args).
 * Maps our custom AppError subclasses to their HTTP status codes.
 */

import { AppError } from '../../utils/errors.js';
import { ApiError } from '../../utils/api-error.js';
import { NODE_ENV } from '../../config/env.js';

// eslint-disable-next-line no-unused-vars
export default function errorMiddleware(err, req, res, next) {
  const isDev = NODE_ENV !== 'production';

  if (err instanceof ApiError || err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.errorCode ?? err.name,
      message: err.message,
    });
  }

  if (err.name === 'MulterError') {
    const tooLarge = err.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400).json({
      error: tooLarge ? 'PayloadTooLargeError' : 'ValidationError',
      message: tooLarge ? 'Uploaded file must be 5 MB or smaller' : err.message,
    });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'PayloadTooLargeError',
      message: 'Request body is too large',
    });
  }

  // Unexpected errors
  console.error('[Server Error]', err);
  return res.status(500).json({
    error: 'InternalServerError',
    message: isDev ? err.message : 'Something went wrong. Please try again.',
  });
}
