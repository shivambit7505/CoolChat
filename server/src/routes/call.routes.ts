import { Router } from 'express';
import { getCallHistory } from '../controllers/call.controller.js';
import { authenticateJwt } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticateJwt as any);

router.get('/history', getCallHistory as any);

export default router;
