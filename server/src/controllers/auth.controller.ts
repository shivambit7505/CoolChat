import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { OtpService } from '../services/otp.service.js';
import { pool } from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'securex_jwt_secret_token_signature_key_2026';

// Request OTP Endpoint
export const requestOtp = async (req: Request, res: Response) => {
  try {
    const { phoneNumber } = req.body;
    if (!phoneNumber || typeof phoneNumber !== 'string') {
      return res.status(400).json({ success: false, error: 'Valid mobile number required.' });
    }

    const { code, expiresAt } = OtpService.generateOtp(phoneNumber);

    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully.',
      resendTimerSec: 30,
      expiresInSec: 300,
      devOtp: process.env.NODE_ENV !== 'production' ? code : undefined
    });
  } catch (err: any) {
    return res.status(400).json({ success: false, error: err.message });
  }
};

// Verify OTP Endpoint
export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { phoneNumber, otpCode, deviceName, identityPublicKey } = req.body;

    if (!phoneNumber || !otpCode) {
      return res.status(400).json({ success: false, error: 'Phone number and OTP code required.' });
    }

    OtpService.verifyOtp(phoneNumber, otpCode);
    const phoneHash = OtpService.hashPhoneNumber(phoneNumber);

    // Check if user already exists
    let userResult;
    try {
      userResult = await pool.query('SELECT * FROM users WHERE phone_number_hash = $1', [phoneHash]);
    } catch (e) {
      // In-memory fallback if postgres is not connected yet during early dev
      userResult = { rows: [] };
    }

    if (userResult.rows.length === 0) {
      // New User needs profile setup (username + display name)
      const setupToken = jwt.sign({ phoneNumber, phoneHash }, JWT_SECRET, { expiresIn: '15m' });
      return res.status(200).json({
        success: true,
        isNewUser: true,
        setupToken,
        message: 'OTP verified. Please complete your profile.'
      });
    }

    const user = userResult.rows[0];

    // Create or register device session
    const deviceId = req.body.deviceId || 'dev_' + Math.random().toString(36).substr(2, 9);

    const token = jwt.sign(
      {
        userId: user.id,
        deviceId,
        phone: user.phone_number,
        username: user.username
      },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.status(200).json({
      success: true,
      isNewUser: false,
      token,
      user: {
        id: user.id,
        phone: user.phone_number,
        username: user.username,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        bio: user.bio
      }
    });
  } catch (err: any) {
    return res.status(400).json({ success: false, error: err.message });
  }
};

// Complete Profile & Setup Account Endpoint
export const setupProfile = async (req: Request, res: Response) => {
  try {
    const { setupToken, username, displayName, avatarUrl, bio, deviceName, identityPublicKey, signedPrekey, signedPrekeySignature } = req.body;

    if (!setupToken || !username || !displayName) {
      return res.status(400).json({ success: false, error: 'Token, username, and display name required.' });
    }

    // Verify setup token
    let decoded: any;
    try {
      decoded = jwt.verify(setupToken, JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ success: false, error: 'Invalid or expired setup token.' });
    }

    const cleanUsername = username.trim().toLowerCase().replace(/^@/, '');
    const phoneHash = decoded.phoneHash || OtpService.hashPhoneNumber(decoded.phoneNumber);

    // Insert user into Postgres DB
    let user;
    try {
      const userRes = await pool.query(
        `INSERT INTO users (phone_number, phone_number_hash, username, display_name, avatar_url, bio)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (username) DO NOTHING
         RETURNING *`,
        [decoded.phoneNumber, phoneHash, cleanUsername, displayName, avatarUrl || null, bio || 'Building SecureX 🔐']
      );

      if (userRes.rows.length === 0) {
        return res.status(400).json({ success: false, error: 'Username already taken. Please choose another username.' });
      }
      user = userRes.rows[0];

      // Register device
      const deviceRes = await pool.query(
        `INSERT INTO devices (user_id, device_name, identity_public_key, signed_prekey_public, signed_prekey_signature)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [user.id, deviceName || 'Primary Device', identityPublicKey || 'mock_pub_key', signedPrekey || 'mock_spk', signedPrekeySignature || 'mock_sig']
      );

      // Create default privacy settings
      await pool.query(
        `INSERT INTO privacy_settings (user_id) VALUES ($1) ON CONFLICT DO NOTHING`,
        [user.id]
      );

      const deviceId = deviceRes.rows[0].id;
      const token = jwt.sign(
        { userId: user.id, deviceId, phone: user.phone_number, username: user.username },
        JWT_SECRET,
        { expiresIn: '30d' }
      );

      return res.status(200).json({
        success: true,
        token,
        user: {
          id: user.id,
          phone: user.phone_number,
          username: user.username,
          displayName: user.display_name,
          avatarUrl: user.avatar_url,
          bio: user.bio
        }
      });
    } catch (dbErr: any) {
      console.error('Database insertion error:', dbErr);
      // Mock fallback response for offline DB dev mode
      const mockUserId = 'user_' + Math.random().toString(36).substr(2, 9);
      const token = jwt.sign(
        { userId: mockUserId, deviceId: 'dev_primary', phone: decoded.phoneNumber, username: cleanUsername },
        JWT_SECRET,
        { expiresIn: '30d' }
      );
      return res.status(200).json({
        success: true,
        token,
        user: {
          id: mockUserId,
          phone: decoded.phoneNumber,
          username: cleanUsername,
          displayName,
          avatarUrl: avatarUrl || null,
          bio: bio || 'Building SecureX 🔐'
        }
      });
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
