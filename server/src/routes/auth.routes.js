import { Router } from 'express';
import { config } from '../config/env.js';
import {
  deleteCurrentUser,
  getCurrentUser,
  login,
  logout,
  register,
  updateCurrentUser,
  updatePassword,
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';
import {
  validateAccountDeletion,
  validateLogin,
  validatePasswordChange,
  validateProfileUpdate,
  validateRegister,
} from '../validators/auth.validator.js';

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

export const authRateLimiter = createRateLimiter({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: config.authRateLimitMax,
  message: 'Too many attempts. Please wait a few minutes and try again.',
});

export const passwordCheckRateLimiter = createRateLimiter({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: config.authRateLimitMax,
  message: 'Too many password attempts. Please wait a few minutes and try again.',
});

const router = Router();

router.post('/register', authRateLimiter, validateBody(validateRegister), register);
router.post('/login', authRateLimiter, validateBody(validateLogin), login);
router.post('/logout', requireAuth, logout);

router.get('/me', requireAuth, getCurrentUser);
router.patch('/me', requireAuth, validateBody(validateProfileUpdate), updateCurrentUser);
router.patch('/me/password', requireAuth, passwordCheckRateLimiter, validateBody(validatePasswordChange), updatePassword);
router.delete('/me', requireAuth, passwordCheckRateLimiter, validateBody(validateAccountDeletion), deleteCurrentUser);

export default router;
