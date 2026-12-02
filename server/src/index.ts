import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import { User } from './models/User';
import { Group } from './models/Group';
import authRoutes from './routes/authRoutes';
import docRoutes from './routes/docRoutes';
import adminRoutes from './routes/adminRoutes';
import chatRoutes from './routes/chatRoutes';
import notificationRoutes from './routes/notificationRoutes';

// Load environment variables from .env
dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO for real-time group chat
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const io = new SocketIOServer(server, {
  cors: {
    origin: clientUrl,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});
app.set('io', io);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (typeof token !== 'string' || !process.env.JWT_SECRET) {
      next(new Error('Authentication required.'));
      return;
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET) as { id?: string };
    if (!payload.id) {
      next(new Error('Invalid authentication token.'));
      return;
    }
    const user = await User.findById(payload.id).select('_id status');
    if (!user || user.status === 'suspended') {
      next(new Error('Account is not authorized to connect.'));
      return;
    }
    socket.data.userId = user._id.toString();
    next();
  } catch {
    next(new Error('Invalid or expired authentication token.'));
  }
});

// Middlewares
app.use(
  cors({
    origin: clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'CodeDocs AI Backend API',
    version: '1.0.0',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/docs', docRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notifications', notificationRoutes);

// Socket.IO Real-time chat handlers
io.on('connection', (socket) => {
  console.log(`🔌 [Socket.IO]: Client connected: ${socket.id}`);
  socket.join(`user:${socket.data.userId}`);

  socket.on('join_group', async (groupId: string, callback?: (result: { success: boolean }) => void) => {
    try {
      const isMember = await Group.exists({ _id: groupId, members: socket.data.userId });
      if (!isMember) {
        callback?.({ success: false });
        return;
      }
      for (const room of socket.rooms) {
        if (room !== socket.id) socket.leave(room);
      }
      await socket.join(groupId);
      callback?.({ success: true });
      console.log(`👥 [Socket.IO]: User ${socket.id} joined channel #${groupId}`);
    } catch (error) {
      console.error('Socket group join error:', error);
      callback?.({ success: false });
    }
  });

  socket.on('disconnect', () => {
    console.log(`🔌 [Socket.IO]: Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

// Connect to Database and start server
const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is required. Add it to server/.env before starting the server.');
    }
    await connectDB();
    server.listen(PORT, () => {
      console.log(`\n🚀 ==========================================`);
      console.log(`📡 CodeDocs AI Backend Running on port ${PORT}`);
      console.log(`🔗 API Base: http://localhost:${PORT}/api`);
      console.log(`🧠 AI Engine: Ollama (${process.env.OLLAMA_BASE_URL || 'http://localhost:11434'} - ${process.env.OLLAMA_MODEL || 'codellama'})`);
      console.log(`==========================================\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
