import mongoose, { Document, Schema, Types } from 'mongoose';

export type BookingStatus = 'confirmed' | 'cancelled' | 'payment_pending' | 'payment_failed';

export interface IRegistration extends Document {
  bookingReference: string;
  event: Types.ObjectId;
  participant: Types.ObjectId;
  ticketTypeId: Types.ObjectId;
  ticketTypeName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone?: string;
  status: BookingStatus;
  cancelledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const registrationSchema = new Schema<IRegistration>(
  {
    bookingReference: { type: String, required: true, unique: true, uppercase: true, index: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    participant: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ticketTypeId: { type: Schema.Types.ObjectId, required: true },
    ticketTypeName: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1, max: 10 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    attendeeName: { type: String, required: true, trim: true },
    attendeeEmail: { type: String, required: true, trim: true, lowercase: true },
    attendeePhone: { type: String, trim: true },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'payment_pending', 'payment_failed'],
      default: 'confirmed',
      index: true,
    },
    cancelledAt: { type: Date },
  },
  { timestamps: true }
);

registrationSchema.index({ event: 1, participant: 1 });

export const Registration = mongoose.model<IRegistration>('Registration', registrationSchema);
