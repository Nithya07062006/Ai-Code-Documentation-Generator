import mongoose from 'mongoose';
import { Server } from 'socket.io';
import { Notification, NotificationType } from '../models/Notification';

interface NotificationInput {
  title: string;
  description: string;
  type: NotificationType;
}

export async function createNotifications(
  userIds: Array<mongoose.Types.ObjectId | string>,
  input: NotificationInput,
  io?: Server
): Promise<void> {
  const recipients = [...new Set(userIds.map((id) => id.toString()))];
  if (!recipients.length) return;

  try {
    const records = await Notification.insertMany(
      recipients.map((userId) => ({ userId, ...input }))
    );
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
  } catch (error) {
    console.error('Create notification error:', error);
  }
}
