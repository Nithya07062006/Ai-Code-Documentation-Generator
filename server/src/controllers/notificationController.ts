import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthenticatedRequest } from '../middleware/auth';
import { Notification } from '../models/Notification';

export const getNotifications = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!._id;
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ userId }).sort({ createdAt: -1 }).limit(50).lean(),
      Notification.countDocuments({ userId, readAt: null }),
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
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, message: 'Could not load notifications.' });
  }
};

export const markNotificationRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { notificationId } = req.params;
    if (typeof notificationId !== 'string' || !mongoose.Types.ObjectId.isValid(notificationId)) {
      res.status(400).json({ success: false, message: 'Invalid notification ID.' });
      return;
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId: req.user!._id, readAt: null },
      { $set: { readAt: new Date() } },
      { new: true }
    );
    if (!notification) {
      const exists = await Notification.exists({ _id: notificationId, userId: req.user!._id });
      if (!exists) {
        res.status(404).json({ success: false, message: 'Notification not found.' });
        return;
      }
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ success: false, message: 'Could not update notification.' });
  }
};

export const markAllNotificationsRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await Notification.updateMany(
      { userId: req.user!._id, readAt: null },
      { $set: { readAt: new Date() } }
    );
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ success: false, message: 'Could not update notifications.' });
  }
};
