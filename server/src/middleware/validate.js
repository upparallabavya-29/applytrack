import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export function validateBody(validator, options) {
  return (req, _res, next) => {
    const { value, errors } = validator(req.body, options);
    if (Object.keys(errors).length > 0) {
      return next(ApiError.badRequest('Please fix the highlighted fields.', errors));
    }
    req.validatedBody = value;
    return next();
  };
}

export function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    if (!mongoose.isValidObjectId(req.params[paramName])) {
      return next(ApiError.badRequest(`Invalid ${paramName}.`));
    }
    return next();
  };
}
