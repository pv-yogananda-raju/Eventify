import mongoose, { Document, Schema, Types } from 'mongoose';

export type PaymentMethod = 'simulated_card' | 'simulated_upi' | 'free';
export type PaymentStatus = 'completed' | 'pending' | 'failed' | 'refunded';

export interface IPayment extends Document {
  registration: Types.ObjectId;
  participant: Types.ObjectId;
  event: Types.ObjectId;
  amount: number;
  currency: string;
  method: PaymentMethod;
  transactionId: string;
  status: PaymentStatus;
  paidAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    registration: { type: Schema.Types.ObjectId, ref: 'Registration', required: true, index: true },
    participant: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    method: { type: String, enum: ['simulated_card', 'simulated_upi', 'free'], required: true },
    transactionId: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: ['completed', 'pending', 'failed', 'refunded'],
      default: 'completed',
      index: true,
    },
    paidAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema);
