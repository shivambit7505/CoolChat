import { Router } from 'express';
import { createStatus, getActiveStatuses } from '../controllers/status.controller.js';
import { authenticateJwt } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticateJwt as any);

router.post('/', createStatus as any);
router.get('/', getActiveStatuses as any);

export default router;
