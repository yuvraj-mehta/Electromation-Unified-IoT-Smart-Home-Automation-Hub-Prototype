export class ApiError extends Error {
  constructor(message, statusCode, errorCode) {
    super(message);
    this.name       = 'ApiError';
    this.statusCode = statusCode;
    this.errorCode  = errorCode ?? 'ApiError';
  }
}

export const notFound      = (msg = 'Not found')           => new ApiError(msg, 404, 'NotFoundError');
export const conflict      = (msg = 'Conflict')             => new ApiError(msg, 409, 'ConflictError');
export const badRequest    = (msg = 'Bad request')          => new ApiError(msg, 400, 'ValidationError');
export const unauthorized  = (msg = 'Unauthorized')         => new ApiError(msg, 401, 'AuthError');
export const forbidden     = (msg = 'Forbidden')            => new ApiError(msg, 403, 'ForbiddenError');
export const internalServerError = (msg = 'Internal error') => new ApiError(msg, 500, 'InternalServerError');
