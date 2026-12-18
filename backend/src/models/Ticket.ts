import mongoose, { Document, Schema, Types } from 'mongoose';

export type TicketStatus = 'valid' | 'used' | 'cancelled';

export interface ITicket extends Document {
  ticketCode: string;
  qrToken: string;
  registration: Types.ObjectId;
  event: Types.ObjectId;
  participant: Types.ObjectId;
  ticketTypeName: string;
  holderName: string;
  status: TicketStatus;
  createdAt: Date;
  updatedAt: Date;
}

const ticketSchema = new Schema<ITicket>(
  {
    ticketCode: { type: String, required: true, unique: true, uppercase: true, index: true },
    qrToken: { type: String, required: true, unique: true, index: true },
    registration: { type: Schema.Types.ObjectId, ref: 'Registration', required: true, index: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    participant: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ticketTypeName: { type: String, required: true, trim: true },
    holderName: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['valid', 'used', 'cancelled'],
      default: 'valid',
      index: true,
    },
  },
  { timestamps: true }
);

export const Ticket = mongoose.model<ITicket>('Ticket', ticketSchema);
