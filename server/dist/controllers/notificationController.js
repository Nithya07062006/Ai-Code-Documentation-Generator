"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.markAllNotificationsRead = exports.markNotificationRead = exports.getNotifications = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Notification_1 = require("../models/Notification");
const getNotifications = async (req, res) => {
    try {
        const userId = req.user._id;
        const [notifications, unreadCount] = await Promise.all([
            Notification_1.Notification.find({ userId }).sort({ createdAt: -1 }).limit(50).lean(),
            Notification_1.Notification.countDocuments({ userId, readAt: null }),
        ]);
        res.status(200).json({
            success: true,
            unreadCount,
            data: notifications.map((notification) => ({
                id: notification._id.toString(),
                title: notification.title,
                description: notification.description,
                type: notification.type,
                readAt: notification.readAt?.toISOString() || null,
                createdAt: notification.createdAt.toISOString(),
            })),
        });
    }
    catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ success: false, message: 'Could not load notifications.' });
    }
};
exports.getNotifications = getNotifications;
const markNotificationRead = async (req, res) => {
    try {
        const { notificationId } = req.params;
        if (typeof notificationId !== 'string' || !mongoose_1.default.Types.ObjectId.isValid(notificationId)) {
            res.status(400).json({ success: false, message: 'Invalid notification ID.' });
            return;
        }
        const notification = await Notification_1.Notification.findOneAndUpdate({ _id: notificationId, userId: req.user._id, readAt: null }, { $set: { readAt: new Date() } }, { new: true });
        if (!notification) {
            const exists = await Notification_1.Notification.exists({ _id: notificationId, userId: req.user._id });
            if (!exists) {
                res.status(404).json({ success: false, message: 'Notification not found.' });
                return;
            }
        }
        res.status(200).json({ success: true });
    }
    catch (error) {
        console.error('Mark notification read error:', error);
        res.status(500).json({ success: false, message: 'Could not update notification.' });
    }
};
exports.markNotificationRead = markNotificationRead;
const markAllNotificationsRead = async (req, res) => {
    try {
        await Notification_1.Notification.updateMany({ userId: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
        res.status(200).json({ success: true });
    }
    catch (error) {
        console.error('Mark all notifications read error:', error);
        res.status(500).json({ success: false, message: 'Could not update notifications.' });
    }
};
exports.markAllNotificationsRead = markAllNotificationsRead;
