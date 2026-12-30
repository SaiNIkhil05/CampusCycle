import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { Server as SocketIOServer } from 'socket.io';
import { connectDB } from './config/db.js';
import { uploadDir } from './middleware/upload.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.routes.js';
import listingsRoutes from './routes/listings.routes.js';
import wishlistRoutes from './routes/wishlist.routes.js';
import requestsRoutes from './routes/requests.routes.js';
import exchangesRoutes from './routes/exchanges.routes.js';
import reviewsRoutes from './routes/reviews.routes.js';
import messagesRoutes from './routes/messages.routes.js';
import reportsRoutes from './routes/reports.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const io = new SocketIOServer(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

app.set('io', io);

// Track online users in memory
const onlineUsers = new Map();

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'campuscycle_dev_jwt_secret_change_in_production_2026_xyz'
    );
    socket.userId = decoded.id;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.userId;
  socket.join(`user:${userId}`);
  const count = (onlineUsers.get(userId) || 0) + 1;
  onlineUsers.set(userId, count);
  io.emit('presence:update', Array.from(onlineUsers.keys()));

  socket.on('conversation:join', (conversationId) => {
    if (conversationId) socket.join(conversationId);
  });

  socket.on('conversation:leave', (conversationId) => {
    if (conversationId) socket.leave(conversationId);
  });

  socket.on('typing:start', ({ conversationId }) => {
    socket.to(conversationId).emit('typing:start', { conversationId, userId });
  });

  socket.on('typing:stop', ({ conversationId }) => {
    socket.to(conversationId).emit('typing:stop', { conversationId, userId });
  });

  socket.on('disconnect', () => {
    const remaining = (onlineUsers.get(userId) || 1) - 1;
    if (remaining <= 0) {
      onlineUsers.delete(userId);
    } else {
      onlineUsers.set(userId, remaining);
    }
    io.emit('presence:update', Array.from(onlineUsers.keys()));
  });
});

// Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Serve uploaded images
app.use('/uploads', express.static(uploadDir));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'CampusCycle API', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingsRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/requests', requestsRoutes);
app.use('/api/exchanges', exchangesRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`[Server] CampusCycle API + Socket.IO running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[Startup Error] Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
