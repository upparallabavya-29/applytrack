import { Router } from 'express';
import { databaseState, isDatabaseConnected } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import applicationRoutes from './application.routes.js';
import authRoutes from './auth.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const database = databaseState();
  const isUp = database === 'connected';
  res.status(isUp ? 200 : 503).json({ data: { status: isUp ? 'ok' : 'unavailable', database } });
});

function requireDatabase(_req, _res, next) {
  next(isDatabaseConnected() ? undefined : ApiError.serviceUnavailable());
}

router.use('/auth', requireDatabase, authRoutes);
router.use('/applications', requireDatabase, applicationRoutes);

export default router;
