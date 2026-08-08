import { Router } from 'express';
import { searchUserByUsername, getUserDevices, logoutDevice } from '../controllers/user.controller.js';
import { authenticateJwt } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticateJwt as any);

router.get('/search', searchUserByUsername as any);
router.get('/devices', getUserDevices as any);
router.post('/devices/logout', logoutDevice as any);

export default router;
