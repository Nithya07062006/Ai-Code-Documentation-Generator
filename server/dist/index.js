"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const db_1 = require("./config/db");
const User_1 = require("./models/User");
const Group_1 = require("./models/Group");
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const docRoutes_1 = __importDefault(require("./routes/docRoutes"));
const adminRoutes_1 = __importDefault(require("./routes/adminRoutes"));
const chatRoutes_1 = __importDefault(require("./routes/chatRoutes"));
const notificationRoutes_1 = __importDefault(require("./routes/notificationRoutes"));
// Load environment variables from .env
dotenv_1.default.config();
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
// Initialize Socket.IO for real-time group chat
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const io = new socket_io_1.Server(server, {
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
        const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        if (!payload.id) {
            next(new Error('Invalid authentication token.'));
            return;
        }
        const user = await User_1.User.findById(payload.id).select('_id status');
        if (!user || user.status === 'suspended') {
            next(new Error('Account is not authorized to connect.'));
            return;
        }
        socket.data.userId = user._id.toString();
        next();
    }
    catch {
        next(new Error('Invalid or expired authentication token.'));
    }
});
// Middlewares
app.use((0, cors_1.default)({
    origin: clientUrl,
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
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
app.use('/api/auth', authRoutes_1.default);
app.use('/api/docs', docRoutes_1.default);
app.use('/api/admin', adminRoutes_1.default);
app.use('/api/chat', chatRoutes_1.default);
app.use('/api/notifications', notificationRoutes_1.default);
// Socket.IO Real-time chat handlers
io.on('connection', (socket) => {
    console.log(`🔌 [Socket.IO]: Client connected: ${socket.id}`);
    socket.join(`user:${socket.data.userId}`);
    socket.on('join_group', async (groupId, callback) => {
        try {
            const isMember = await Group_1.Group.exists({ _id: groupId, members: socket.data.userId });
            if (!isMember) {
                callback?.({ success: false });
                return;
            }
            for (const room of socket.rooms) {
                if (room !== socket.id)
                    socket.leave(room);
            }
            await socket.join(groupId);
            callback?.({ success: true });
            console.log(`👥 [Socket.IO]: User ${socket.id} joined channel #${groupId}`);
        }
        catch (error) {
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
        await (0, db_1.connectDB)();
        server.listen(PORT, () => {
            console.log(`\n🚀 ==========================================`);
            console.log(`📡 CodeDocs AI Backend Running on port ${PORT}`);
            console.log(`🔗 API Base: http://localhost:${PORT}/api`);
            console.log(`🧠 AI Engine: Ollama (${process.env.OLLAMA_BASE_URL || 'http://localhost:11434'} - ${process.env.OLLAMA_MODEL || 'codellama'})`);
            console.log(`==========================================\n`);
        });
    }
    catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
