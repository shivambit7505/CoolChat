import crypto from 'crypto';

interface OtpEntry {
  code: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

// In-memory OTP Cache (can be backed by Redis in production)
const otpStore = new Map<string, OtpEntry>();

export class OtpService {
  // Generate 6-digit OTP
  static generateOtp(phone: string): { code: string; expiresAt: number } {
    const existing = otpStore.get(phone);
    const now = Date.now();

    // Enforce 30s resend timer
    if (existing && now - existing.lastSentAt < 30000) {
      throw new Error(`Please wait ${Math.ceil((30000 - (now - existing.lastSentAt)) / 1000)} seconds before requesting a new OTP.`);
    }

    // Default development OTP is 123456 or random 6-digit in production
    const code = process.env.NODE_ENV === 'production' 
      ? Math.floor(100000 + Math.random() * 900000).toString() 
      : '123456';

    const expiresAt = now + 5 * 60 * 1000; // 5 minutes TTL

    otpStore.set(phone, {
      code,
      expiresAt,
      attempts: 0,
      lastSentAt: now,
    });

    console.log(`[SECUREX OTP SERVICE] OTP for ${phone} is: ${code}`);

    return { code, expiresAt };
  }

  // Verify OTP
  static verifyOtp(phone: string, inputCode: string): boolean {
    const entry = otpStore.get(phone);
    if (!entry) {
      throw new Error('OTP expired or not requested. Please request a new OTP.');
    }

    if (Date.now() > entry.expiresAt) {
      otpStore.delete(phone);
      throw new Error('OTP has expired. Request a new one.');
    }

    if (entry.attempts >= 5) {
      otpStore.delete(phone);
      throw new Error('Maximum OTP verification attempts exceeded. Account temporarily locked.');
    }

    if (entry.code !== inputCode) {
      entry.attempts += 1;
      otpStore.set(phone, entry);
      throw new Error(`Invalid OTP code. ${5 - entry.attempts} attempts remaining.`);
    }

    // OTP verified successfully — clear OTP entry
    otpStore.delete(phone);
    return true;
  }

  // Hash phone number for privacy preservation
  static hashPhoneNumber(phone: string): string {
    return crypto.createHash('sha256').update(phone + '_SECUREX_SALT_2026').digest('hex');
  }
}
