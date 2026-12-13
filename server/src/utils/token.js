import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

const JWT_ALGORITHM = 'HS256';

export function signAccessToken(userId, tokenVersion = 0) {
  return jwt.sign({ sub: String(userId), ver: tokenVersion }, config.jwtSecret, {
    algorithm: JWT_ALGORITHM,
    expiresIn: config.jwtExpiresIn,
    jwtid: randomUUID(),
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, config.jwtSecret, { algorithms: [JWT_ALGORITHM] });
}
