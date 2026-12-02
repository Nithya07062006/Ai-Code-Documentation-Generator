import mongoose, { Document, Schema } from 'mongoose';

export type ActivityCategory = 'auth' | 'documents' | 'users' | 'groups' | 'chat' | 'system';

export interface IActivityLog extends Document {
  actorId: mongoose.Types.ObjectId | null;
  actorName: string;
  actorEmail: string;
  actorRole: 'user' | 'admin' | 'system';
  action: string;
  category: ActivityCategory;
  targetType: string;
  targetId: string;
  targetName: string;
  details: string;
  ipAddress: string;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    actorName: { type: String, required: true, maxlength: 100 },
    actorEmail: { type: String, default: '', maxlength: 200 },
    actorRole: { type: String, enum: ['user', 'admin', 'system'], required: true },
    action: { type: String, required: true, maxlength: 120 },
    category: {
      type: String,
      enum: ['auth', 'documents', 'users', 'groups', 'chat', 'system'],
      required: true,
      index: true,
    },
    targetType: { type: String, default: '', maxlength: 80 },
    targetId: { type: String, default: '', maxlength: 100 },
    targetName: { type: String, default: '', maxlength: 160 },
    details: { type: String, default: '', maxlength: 500 },
    ipAddress: { type: String, default: '', maxlength: 100 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ActivityLogSchema.index({ createdAt: -1 });
ActivityLogSchema.index({ category: 1, createdAt: -1 });

export const ActivityLog = mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);
