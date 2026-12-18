import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Feedback } from '../models/Feedback';
import { Event } from '../models/Event';
import { Attendance } from '../models/Attendance';
import { Registration } from '../models/Registration';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const submitFeedback = asyncHandler(async (req: Request, res: Response) => {
  const { eventId, overallRating, organizationRating, venueRating, comments } = req.body;

  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found.', 404);

  const isCompleted = event.status === 'completed' || new Date(event.eventDate) < new Date();
  if (!isCompleted) {
    throw new AppError('Feedback can only be submitted after the event is completed.', 400);
  }

  const attended = await Attendance.findOne({ event: eventId, participant: req.user!.id });
  const registered = await Registration.findOne({
    event: eventId,
    participant: req.user!.id,
    status: 'confirmed',
  });

  if (!attended && !registered) {
    throw new AppError('Only registered or attended participants can submit feedback.', 403);
  }

  const existing = await Feedback.findOne({ event: eventId, participant: req.user!.id });
  if (existing) {
    throw new AppError('You have already submitted feedback for this event.', 409);
  }

  const feedback = await Feedback.create({
    event: new Types.ObjectId(eventId),
    participant: new Types.ObjectId(req.user!.id),
    overallRating,
    organizationRating,
    venueRating,
    comments,
  });

  res.status(201).json({ success: true, data: feedback });
});

export const getEventFeedback = asyncHandler(async (req: Request, res: Response) => {
  const feedbacks = await Feedback.find({ event: req.params.eventId })
    .populate('participant', 'name')
    .sort({ createdAt: -1 });

  const stats = await Feedback.aggregate([
    { $match: { event: new Types.ObjectId(String(req.params.eventId)) } },
    {
      $group: {
        _id: '$event',
        count: { $sum: 1 },
        avgOverall: { $avg: '$overallRating' },
        avgOrganization: { $avg: '$organizationRating' },
        avgVenue: { $avg: '$venueRating' },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: {
      feedbacks,
      summary: stats[0] || { count: 0, avgOverall: 0, avgOrganization: 0, avgVenue: 0 },
    },
  });
});

export const getMyFeedback = asyncHandler(async (req: Request, res: Response) => {
  const feedbacks = await Feedback.find({ participant: req.user!.id })
    .populate('event', 'title eventDate city')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: feedbacks });
});
