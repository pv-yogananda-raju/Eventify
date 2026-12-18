import mongoose, { Document, Schema, Types } from 'mongoose';

export type EventStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'published'
  | 'rejected'
  | 'cancelled'
  | 'completed';

export type EventMode = 'offline' | 'online' | 'hybrid';

export interface ITicketType {
  _id: Types.ObjectId;
  name: string;
  price: number;
  totalQuantity: number;
  soldQuantity: number;
  description?: string;
}

export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  category: Types.ObjectId;
  organizer: Types.ObjectId;
  organizerName: string;
  bannerUrl: string;
  eventDate: Date;
  startTime: string;
  endTime: string;
  registrationCloseDate: Date;
  venueName: string;
  address: string;
  city: string;
  mode: EventMode;
  onlineLink?: string;
  capacity: number;
  ticketTypes: ITicketType[];
  status: EventStatus;
  rejectionReason?: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ticketTypeSchema = new Schema<ITicketType>(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    price: { type: Number, required: true, min: 0 },
    totalQuantity: { type: Number, required: true, min: 1 },
    soldQuantity: { type: Number, default: 0, min: 0 },
    description: { type: String, trim: true, maxlength: 200 },
  },
  { _id: true }
);

const eventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    organizerName: { type: String, required: true, trim: true },
    bannerUrl: { type: String, required: true, trim: true },
    eventDate: { type: Date, required: true, index: true },
    startTime: { type: String, required: true, trim: true },
    endTime: { type: String, required: true, trim: true },
    registrationCloseDate: { type: Date, required: true },
    venueName: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true, index: true },
    mode: { type: String, enum: ['offline', 'online', 'hybrid'], default: 'offline' },
    onlineLink: { type: String, trim: true },
    capacity: { type: Number, required: true, min: 1 },
    ticketTypes: {
      type: [ticketTypeSchema],
      validate: {
        validator: (arr: ITicketType[]) => arr && arr.length > 0,
        message: 'At least one ticket category is required',
      },
    },
    status: {
      type: String,
      enum: ['draft', 'pending_approval', 'approved', 'published', 'rejected', 'cancelled', 'completed'],
      default: 'draft',
      index: true,
    },
    rejectionReason: { type: String, trim: true },
    isFeatured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

eventSchema.index({ title: 'text', description: 'text', city: 'text', venueName: 'text' });
eventSchema.index({ status: 1, eventDate: 1 });

export const Event = mongoose.model<IEvent>('Event', eventSchema);
