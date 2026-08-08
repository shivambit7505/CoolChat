import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { pool } from '../config/db.js';

// In-Memory Dev Status Cache
const devStatusStore: any[] = [
  {
    id: 'st_rahul_1',
    userId: 'usr_rahul',
    username: 'rahul',
    displayName: 'Rahul Sharma',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    mediaType: 'photo',
    mediaUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
    caption: 'Building with zero-knowledge 🛡️',
    privacyRule: 'everyone',
    viewsCount: 42,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    expiresAt: new Date(Date.now() + 23 * 3600000).toISOString()
  },
  {
    id: 'st_priya_1',
    userId: 'usr_priya',
    username: 'priya',
    displayName: 'Priya Verma',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    mediaType: 'photo',
    mediaUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
    caption: 'E2EE Forward Secrecy ✨',
    privacyRule: 'contacts',
    viewsCount: 19,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    expiresAt: new Date(Date.now() + 22 * 3600000).toISOString()
  }
];

// Post 24h Status / Story
export const createStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const username = req.user?.username;
    const { mediaUrl, mediaType, caption, privacyRule } = req.body;

    if (!mediaUrl && !caption) {
      return res.status(400).json({ success: false, error: 'Status content required.' });
    }

    const newStatus = {
      id: 'st_' + Math.random().toString(36).substr(2, 9),
      userId,
      username,
      displayName: req.user?.username || 'User',
      avatarUrl: null,
      mediaType: mediaType || 'photo',
      mediaUrl: mediaUrl || null,
      caption: caption || '',
      privacyRule: privacyRule || 'contacts',
      viewsCount: 0,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 3600000).toISOString()
    };

    devStatusStore.unshift(newStatus);

    try {
      await pool.query(
        `INSERT INTO statuses (user_id, encrypted_media_ref, media_type, caption, privacy_rule)
         VALUES ($1, $2, $3, $4, $5)`,
        [userId, mediaUrl || 'text_only', mediaType || 'photo', caption || '', privacyRule || 'contacts']
      );
    } catch (e) {
      // Ignore DB err in offline dev mode
    }

    return res.status(201).json({ success: true, status: newStatus });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

// Get Active 24h Statuses
export const getActiveStatuses = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const now = new Date().toISOString();
    const active = devStatusStore.filter(s => s.expiresAt > now);

    return res.status(200).json({ success: true, statuses: active });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
