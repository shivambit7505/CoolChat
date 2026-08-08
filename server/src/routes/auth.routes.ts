import { Router } from 'express';
import { requestOtp, verifyOtp, setupProfile } from '../controllers/auth.controller.js';
import { otpRateLimiter, authRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/request-otp', otpRateLimiter, requestOtp);
router.post('/verify-otp', authRateLimiter, verifyOtp);
router.post('/setup-profile', setupProfile);

export default router;
