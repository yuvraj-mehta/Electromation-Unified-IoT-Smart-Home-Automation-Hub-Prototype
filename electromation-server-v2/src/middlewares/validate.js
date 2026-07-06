import { badRequest } from '../utils/api-error.js';

export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const msg = result.error.issues
        .map(i => `${i.path.join('.')}: ${i.message}`)
        .join('; ');
      return next(badRequest(msg));
    }
    req.body = result.data;
    next();
  };
}
