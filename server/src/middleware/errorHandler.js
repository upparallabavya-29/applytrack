import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

const DATABASE_UNAVAILABLE_ERRORS = new Set([
  'MongooseServerSelectionError',
  'MongoServerSelectionError',
  'MongoNetworkError',
  'MongoNetworkTimeoutError',
  'MongoNotConnectedError',
  'MongoTopologyClosedError',
]);

export function normalizeError(error) {
  if (error instanceof ApiError) return error;

  if (error.type === 'entity.parse.failed') return ApiError.badRequest('Request body is not valid JSON.');
  if (error.type === 'entity.too.large') return new ApiError(413, 'Request body is too large.');

  if (DATABASE_UNAVAILABLE_ERRORS.has(error.name) || /buffering timed out/.test(error.message)) {
    return ApiError.serviceUnavailable();
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const details = Object.fromEntries(
      Object.entries(error.errors).map(([field, fieldError]) => [field, fieldError.message]),
    );
    return ApiError.badRequest('Please fix the highlighted fields.', details);
  }
  if (error instanceof mongoose.Error.DocumentNotFoundError) {
    return ApiError.notFound(/model "User"/.test(error.message) ? 'Account not found.' : 'Application not found.');
  }
  if (error instanceof mongoose.Error.VersionError) {
    return new ApiError(409, 'This record was changed at the same time. Reload it and try again.');
  }
  if (error instanceof URIError) return ApiError.badRequest('The URL is not valid.');
  if (error instanceof mongoose.Error.CastError) {
    return ApiError.badRequest(`Invalid value for ${error.path}.`);
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern ?? {})[0] ?? 'value';
    return new ApiError(409, `That ${field} is already in use.`, { [field]: `This ${field} is already registered.` });
  }
  if (error.expose && Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    return new ApiError(error.status, error.message);
  }
  return null;
}

export function errorHandler(error, req, res, _next) {
  const apiError = normalizeError(error);

  if (!apiError) {
    console.error(`[error] ${req.method} ${req.originalUrl}`, error);
    return res.status(500).json({ error: { message: 'Something went wrong. Please try again later.' } });
  }

  const body = { error: { message: apiError.message } };
  if (apiError.details) body.error.details = apiError.details;
  return res.status(apiError.statusCode).json(body);
}
