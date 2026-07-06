/**
 * api/middlewares/readiness.middleware.js
 *
 * Rejects requests with 503 Service Unavailable if the Matter stack
 * is still initializing. This prevents the dashboard from showing
 * "dead" or "frozen" controls during hub boot.
 */

import { getIsMatterReady } from '../../matter/index.js';

export default function readinessMiddleware(req, res, next) {
  if (!getIsMatterReady()) {
    return res.status(503).json({
      error: 'ServiceUnavailable',
      message: 'Electromation Hub is initializing. Please wait a few moments...',
      retry_after_seconds: 5
    });
  }
  next();
}
