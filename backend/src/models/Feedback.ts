import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IFeedback extends Document {
  event: Types.ObjectId;
  participant: Types.ObjectId;
  overallRating: number;
  organizationRating: number;
  venueRating: number;
  comments: string;
  createdAt: Date;
  updatedAt: Date;
}

const feedbackSchema = new Schema<IFeedback>(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    participant: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    overallRating: { type: Number, required: true, min: 1, max: 5 },
    organizationRating: { type: Number, required: true, min: 1, max: 5 },
    venueRating: { type: Number, required: true, min: 1, max: 5 },
    comments: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

feedbackSchema.index({ event: 1, participant: 1 }, { unique: true });

export const Feedback = mongoose.model<IFeedback>('Feedback', feedbackSchema);
