import { ApiError } from '../utils/ApiError.js';

/**
 * Guards write endpoints: the request must be JSON, and its parsed body must be
 * a plain object (not an array, string or null). Runs after express.json().
 */
export function validateJson(req, res, next) {
  if (!req.is('application/json')) {
    return next(new ApiError(415, 'Content-Type must be application/json'));
  }
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(ApiError.badRequest('Request body must be a JSON object'));
  }
  return next();
}
