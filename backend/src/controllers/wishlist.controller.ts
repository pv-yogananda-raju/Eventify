import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Wishlist } from '../models/Wishlist';
import { Event } from '../models/Event';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const getWishlist = asyncHandler(async (req: Request, res: Response) => {
  const items = await Wishlist.find({ participant: req.user!.id })
    .populate({
      path: 'event',
      populate: { path: 'category', select: 'name slug color' },
    })
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: items });
});

export const addToWishlist = asyncHandler(async (req: Request, res: Response) => {
  const { eventId } = req.body;
  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found.', 404);

  const existing = await Wishlist.findOne({ participant: req.user!.id, event: eventId });
  if (existing) {
    throw new AppError('Event is already in your wishlist.', 409);
  }

  const item = await Wishlist.create({
    participant: new Types.ObjectId(req.user!.id),
    event: new Types.ObjectId(eventId),
  });
  res.status(201).json({ success: true, data: item });
});

export const removeFromWishlist = asyncHandler(async (req: Request, res: Response) => {
  await Wishlist.findOneAndDelete({
    participant: req.user!.id,
    event: req.params.eventId,
  });
  res.status(200).json({ success: true, data: { removed: true } });
});
