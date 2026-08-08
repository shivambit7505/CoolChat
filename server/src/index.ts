import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import statusRoutes from './routes/status.routes.js';
import callRoutes from './routes/call.routes.js';
import { zeroKnowledgeLoggerMiddleware, logger } from './middleware/zeroKnowledgeLogger.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { setupChatSockets } from './sockets/chat.socket.js';
import { setupCallSockets } from './sockets/call.socket.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Socket.io setup with CORS
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Security & Logging Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(zeroKnowledgeLoggerMiddleware);
app.use('/api/', apiRateLimiter);

// REST API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/statuses', statusRoutes);
app.use('/api/calls', callRoutes);

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    platform: 'SecureX Privacy Engine',
    timestamp: new Date().toISOString()
  });
});

// Real-Time Socket Handlers
setupChatSockets(io);
setupCallSockets(io);

// Start Server
server.listen(PORT, () => {
  logger.info(`🚀 SecureX Server running on http://localhost:${PORT}`);
  logger.info(`🔒 Zero-Knowledge Security & WebRTC Signaling Ready`);
});
