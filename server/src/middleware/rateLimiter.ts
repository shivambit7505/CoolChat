import rateLimit from 'express-rate-limit';

// Strict Rate Limiter for OTP Requests (Max 3 requests per 5 minutes)
export const otpRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 3,
  message: {
    success: false,
    error: 'Too many OTP requests. Please wait 5 minutes before trying again.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Strict Rate Limiter for Login/OTP Verification (Max 5 attempts per 10 minutes)
export const authRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    error: 'Too many verification attempts. Please wait 10 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// General API Rate Limiter (100 requests per minute)
export const apiRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    error: 'Rate limit exceeded. Slow down.'
  }
});
