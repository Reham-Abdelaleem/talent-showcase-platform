import { ApiError } from '../utils/ApiError.js';

/** 404 for any route that no earlier handler answered. */
export function notFound(req, res, next) {
  next(ApiError.notFound(`No route for ${req.method} ${req.originalUrl}`));
}

/**
 * Central error handler. Converts ApiError, malformed JSON, oversize bodies and
 * Mongoose validation/cast errors into consistent JSON. Unknown errors are logged
 * server-side and returned as a generic 500 so internals never leak to clients.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: { message: err.message, details: err.details } });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Malformed JSON body' } });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: { message: 'Request body is too large' } });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({ error: { message: `Invalid value for ${err.path}` } });
  }
  if (err?.name === 'ValidationError') {
    return res.status(422).json({ error: { message: 'Database validation failed' } });
  }

  console.error('[error]', err);
  return res.status(500).json({ error: { message: 'Internal server error' } });
}
