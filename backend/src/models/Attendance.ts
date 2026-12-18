import mongoose, { Document, Schema, Types } from 'mongoose';

export type CheckInMethod = 'qr_scan' | 'manual';

export interface IAttendance extends Document {
  event: Types.ObjectId;
  ticket: Types.ObjectId;
  participant: Types.ObjectId;
  checkedInBy: Types.ObjectId;
  checkedInAt: Date;
  method: CheckInMethod;
}

const attendanceSchema = new Schema<IAttendance>(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    ticket: { type: Schema.Types.ObjectId, ref: 'Ticket', required: true, unique: true, index: true },
    participant: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    checkedInBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    checkedInAt: { type: Date, default: Date.now },
    method: { type: String, enum: ['qr_scan', 'manual'], default: 'qr_scan' },
  },
  { timestamps: false }
);

export const Attendance = mongoose.model<IAttendance>('Attendance', attendanceSchema);
