import jwt from 'jsonwebtoken';
import { RevokedToken } from '../models/RevokedToken.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/token.js';

export async function requireAuth(req, _res, next) {
  const header = req.get('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(ApiError.unauthorized());
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return next(ApiError.unauthorized('Your session has expired. Please log in again.'));
    }
    return next(ApiError.unauthorized('Invalid session. Please log in again.'));
  }

  const [user, isRevoked] = await Promise.all([
    User.findById(payload.sub),
    payload.jti ? RevokedToken.exists({ jti: payload.jti }) : null,
  ]);
  if (!user) return next(ApiError.unauthorized('Account not found. Please log in again.'));
  if (isRevoked) return next(ApiError.unauthorized('You logged out of this session. Please log in again.'));
  if ((payload.ver ?? 0) !== user.tokenVersion) {
    return next(ApiError.unauthorized('Your password was changed. Please log in again.'));
  }

  req.user = user;
  req.tokenPayload = payload;
  return next();
}
