export function sendSuccess(res, data, statusCode = 200, message = 'Success') {
  res.status(statusCode).json({ success: true, message, data });
}
