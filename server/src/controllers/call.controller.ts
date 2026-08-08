import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { pool } from '../config/db.js';

const devCallHistory = [
  {
    id: 'call_1',
    peerName: 'Rahul Sharma',
    peerUsername: 'rahul',
    peerAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    type: 'voice',
    direction: 'incoming',
    status: 'answered',
    durationSec: 154,
    timestamp: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 'call_2',
    peerName: 'Priya Verma',
    peerUsername: 'priya',
    peerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    type: 'video',
    direction: 'outgoing',
    status: 'answered',
    durationSec: 420,
    timestamp: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'call_3',
    peerName: 'Aman Gupta',
    peerUsername: 'aman',
    peerAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
    type: 'voice',
    direction: 'missed',
    status: 'missed',
    durationSec: 0,
    timestamp: new Date(Date.now() - 172800000).toISOString()
  }
];

export const getCallHistory = async (req: AuthenticatedRequest, res: Response) => {
  try {
    return res.status(200).json({ success: true, calls: devCallHistory });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
