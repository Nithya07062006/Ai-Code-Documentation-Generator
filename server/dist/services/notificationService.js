"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNotifications = createNotifications;
const Notification_1 = require("../models/Notification");
async function createNotifications(userIds, input, io) {
    const recipients = [...new Set(userIds.map((id) => id.toString()))];
    if (!recipients.length)
        return;
    try {
        const records = await Notification_1.Notification.insertMany(recipients.map((userId) => ({ userId, ...input })));
        records.forEach((notification) => {
            const userId = notification.userId.toString();
            io?.to(`user:${userId}`).emit('new_notification', {
                id: notification._id.toString(),
                title: notification.title,
                description: notification.description,
                type: notification.type,
                readAt: notification.readAt,
                createdAt: notification.createdAt.toISOString(),
            });
        });
    }
    catch (error) {
        console.error('Create notification error:', error);
    }
}
