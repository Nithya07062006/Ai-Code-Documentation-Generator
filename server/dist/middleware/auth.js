"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminOnly = exports.protect = exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not configured.');
    }
    return secret;
};
/**
 * Generate a signed JWT token
 */
const generateToken = (id, role) => {
    const secret = getJwtSecret();
    const options = {
        expiresIn: (process.env.JWT_EXPIRES_IN || '7d'),
    };
    return jsonwebtoken_1.default.sign({ id, role }, secret, options);
};
exports.generateToken = generateToken;
/**
 * Middleware: Verify JWT Bearer Token
 */
const protect = async (req, res, next) => {
    let token;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
    }
    if (!token) {
        res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, getJwtSecret());
        const user = await User_1.User.findById(decoded.id).select('-password');
        if (!user) {
            res.status(401).json({ success: false, message: 'User belonging to this token no longer exists.' });
            return;
        }
        if (user.status === 'suspended') {
            res.status(403).json({ success: false, message: 'Account suspended. Contact administrator.' });
            return;
        }
        req.user = user;
        next();
    }
    catch (err) {
        res.status(401).json({ success: false, message: 'Invalid or expired token.' });
    }
};
exports.protect = protect;
/**
 * Middleware: Admin Role Verification
 */
const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        res.status(403).json({ success: false, message: 'Access denied. Administrator privileges required.' });
        return;
    }
    next();
};
exports.adminOnly = adminOnly;
