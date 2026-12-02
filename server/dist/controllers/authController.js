"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.adminLogin = exports.login = exports.register = void 0;
const User_1 = require("../models/User");
const auth_1 = require("../middleware/auth");
const activityLogService_1 = require("../services/activityLogService");
/**
 * @desc    Register a new developer user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (typeof name !== 'string' || !name.trim() ||
            typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            typeof password !== 'string' || password.length < 6) {
            res.status(400).json({
                success: false,
                message: 'Provide a name, valid email address, and password with at least 6 characters.',
            });
            return;
        }
        const normalizedEmail = email.trim().toLowerCase();
        // Check if user already exists
        const existingUser = await User_1.User.findOne({ email: normalizedEmail });
        if (existingUser) {
            res.status(400).json({ success: false, message: 'An account with this email already exists.' });
            return;
        }
        // Create user
        const user = await User_1.User.create({
            name,
            email: normalizedEmail,
            password,
            role: 'user',
            status: 'active',
        });
        const token = (0, auth_1.generateToken)(user._id.toString(), 'user');
        await (0, activityLogService_1.recordActivity)({
            actorId: user._id,
            actorName: user.name,
            actorEmail: user.email,
            actorRole: 'user',
            action: 'Registered account',
            category: 'auth',
            targetType: 'User',
            targetId: user._id.toString(),
            targetName: user.name,
            request: req,
        });
        res.status(201).json({
            success: true,
            message: 'Account registered successfully.',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                status: user.status,
            },
        });
    }
    catch (error) {
        if (error?.code === 11000) {
            res.status(409).json({ success: false, message: 'An account with this email already exists.' });
            return;
        }
        console.error('Registration Error:', error);
        res.status(500).json({ success: false, message: error.message || 'Internal server error.' });
    }
};
exports.register = register;
/**
 * @desc    Login developer user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
            res.status(400).json({ success: false, message: 'Please provide email and password.' });
            return;
        }
        // Public workspace login is only for regular user accounts.
        const user = await User_1.User.findOne({ email: email.trim().toLowerCase() }).select('+password');
        if (!user) {
            res.status(401).json({ success: false, message: 'Invalid email or password.' });
            return;
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch || user.role !== 'user') {
            res.status(401).json({ success: false, message: 'Invalid email or password.' });
            return;
        }
        if (user.status === 'suspended') {
            res.status(403).json({ success: false, message: 'Your account is suspended. Contact administrator.' });
            return;
        }
        await (0, activityLogService_1.recordActivity)({
            actorId: user._id,
            actorName: user.name,
            actorEmail: user.email,
            actorRole: user.role,
            action: 'Signed in',
            category: 'auth',
            targetType: 'Account',
            targetId: user._id.toString(),
            request: req,
        });
        const token = (0, auth_1.generateToken)(user._id.toString(), user.role);
        res.status(200).json({
            success: true,
            message: 'Logged in successfully.',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                status: user.status,
            },
        });
    }
    catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ success: false, message: error.message || 'Internal server error.' });
    }
};
exports.login = login;
/**
 * @desc    Admin secure login
 * @route   POST /api/auth/admin-login
 * @access  Restricted
 */
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const configuredAdminEmail = process.env.ADMIN_EMAIL;
        const configuredAdminPass = process.env.ADMIN_PASSWORD;
        if (!configuredAdminEmail || !configuredAdminPass) {
            res.status(503).json({ success: false, message: 'Administrator credentials are not configured on the server.' });
            return;
        }
        if (!email || !password) {
            res.status(400).json({ success: false, message: 'Admin email and passkey required.' });
            return;
        }
        if (email.trim().toLowerCase() !== configuredAdminEmail.toLowerCase() ||
            password !== configuredAdminPass) {
            res.status(401).json({ success: false, message: 'Invalid administrator credentials. Access denied.' });
            return;
        }
        // Ensure Admin record exists in MongoDB Atlas
        let adminUser = await User_1.User.findOne({ email: configuredAdminEmail.toLowerCase() });
        if (!adminUser) {
            adminUser = await User_1.User.create({
                name: 'Nithya (Administrator)',
                email: configuredAdminEmail.toLowerCase(),
                password: configuredAdminPass,
                role: 'admin',
                status: 'active',
            });
        }
        const token = (0, auth_1.generateToken)(adminUser._id.toString(), 'admin');
        await (0, activityLogService_1.recordActivity)({
            actorId: adminUser._id,
            actorName: adminUser.name,
            actorEmail: adminUser.email,
            actorRole: 'admin',
            action: 'Admin signed in',
            category: 'auth',
            targetType: 'Admin account',
            targetId: adminUser._id.toString(),
            request: req,
        });
        res.status(200).json({
            success: true,
            message: 'Admin authenticated successfully.',
            token,
            admin: {
                id: adminUser._id,
                name: adminUser.name,
                email: adminUser.email,
                role: 'admin',
            },
        });
    }
    catch (error) {
        console.error('Admin Login Error:', error);
        res.status(500).json({ success: false, message: error.message || 'Internal server error.' });
    }
};
exports.adminLogin = adminLogin;
/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            user: req.user,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Internal server error.' });
    }
};
exports.getMe = getMe;
