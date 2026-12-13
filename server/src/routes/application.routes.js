import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  getStats,
  listApplications,
  updateApplication,
} from '../controllers/application.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateObjectId } from '../middleware/validate.js';
import { validateApplication } from '../validators/application.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', listApplications);
router.post('/', validateBody(validateApplication), createApplication);
router.get('/stats', getStats);
router.get('/:id', validateObjectId(), getApplication);
router.patch('/:id', validateObjectId(), validateBody(validateApplication, { partial: true }), updateApplication);
router.delete('/:id', validateObjectId(), deleteApplication);

export default router;
