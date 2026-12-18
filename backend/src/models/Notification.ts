import mongoose, { Document, Schema, Types } from 'mongoose';

export type NotificationType = 'booking' | 'approval' | 'reminder' | 'system';

export interface INotification extends Document {
  user: Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  link?: string;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    message: { type: String, required: true, trim: true, maxlength: 500 },
    type: { type: String, enum: ['booking', 'approval', 'reminder', 'system'], default: 'system' },
    isRead: { type: Boolean, default: false, index: true },
    link: { type: String, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
