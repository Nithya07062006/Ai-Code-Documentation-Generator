import mongoose from 'mongoose';
import { Request } from 'express';
import { ActivityCategory, ActivityLog } from '../models/ActivityLog';

interface ActivityLogInput {
  actorId?: mongoose.Types.ObjectId | null;
  actorName: string;
  actorEmail?: string;
  actorRole: 'user' | 'admin' | 'system';
  action: string;
  category: ActivityCategory;
  targetType?: string;
  targetId?: string;
  targetName?: string;
  details?: string;
  request?: Request;
}

export async function recordActivity(input: ActivityLogInput): Promise<void> {
  try {
    await ActivityLog.create({
      actorId: input.actorId || null,
      actorName: input.actorName,
      actorEmail: input.actorEmail || '',
      actorRole: input.actorRole,
      action: input.action,
      category: input.category,
      targetType: input.targetType || '',
      targetId: input.targetId || '',
      targetName: input.targetName || '',
      details: input.details || '',
      ipAddress: input.request?.ip || input.request?.socket.remoteAddress || '',
    });
  } catch (error) {
    console.error('Activity audit write failed:', error);
  }
}
