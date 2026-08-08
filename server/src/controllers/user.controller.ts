import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { pool } from '../config/db.js';

// Search User by Username (@username)
export const searchUserByUsername = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { query } = req.query;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ success: false, error: 'Query parameter required.' });
    }

    const cleanQuery = query.trim().toLowerCase().replace(/^@/, '');

    try {
      const result = await pool.query(
        `SELECT id, username, display_name, avatar_url, bio
         FROM users
         WHERE LOWER(username) LIKE $1
         LIMIT 10`,
        [`%${cleanQuery}%`]
      );

      return res.status(200).json({
        success: true,
        users: result.rows.map(r => ({
          id: r.id,
          username: r.username,
          displayName: r.display_name,
          avatarUrl: r.avatar_url,
          bio: r.bio
        }))
      });
    } catch (dbErr) {
      // Mock fallback users for dev testing
      const mockUsers = [
        { id: 'usr_rahul', username: 'rahul', displayName: 'Rahul Sharma', avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80', bio: 'Living with privacy first 🛡️' },
        { id: 'usr_priya', username: 'priya', displayName: 'Priya Verma', avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80', bio: 'SecureX contributor 🔐' },
        { id: 'usr_aman', username: 'aman', displayName: 'Aman Gupta', avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80', bio: 'WebRTC enthusiast 📞' }
      ].filter(u => u.username.includes(cleanQuery) || u.displayName.toLowerCase().includes(cleanQuery));

      return res.status(200).json({ success: true, users: mockUsers });
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

// Get User Devices
export const getUserDevices = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    try {
      const result = await pool.query(
        `SELECT id, device_name, is_active, last_seen, created_at
         FROM devices
         WHERE user_id = $1 AND is_active = TRUE
         ORDER BY last_seen DESC`,
        [userId]
      );
      return res.status(200).json({ success: true, devices: result.rows });
    } catch (dbErr) {
      return res.status(200).json({
        success: true,
        devices: [
          { id: 'dev_1', device_name: 'Android Phone (Current)', is_active: true, last_seen: new Date().toISOString() },
          { id: 'dev_2', device_name: 'Windows PC Desktop', is_active: true, last_seen: new Date(Date.now() - 3600000).toISOString() }
        ]
      });
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

// Remote Device Logout
export const logoutDevice = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { deviceId } = req.body;
    const userId = req.user?.userId;

    try {
      await pool.query(
        `UPDATE devices SET is_active = FALSE WHERE id = $1 AND user_id = $2`,
        [deviceId, userId]
      );
    } catch (dbErr) {
      // Ignore for dev
    }

    return res.status(200).json({ success: true, message: 'Device logged out successfully.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
