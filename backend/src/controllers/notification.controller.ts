import { Request, Response } from 'express';
import { Notification } from '../models/Notification';
import { asyncHandler } from '../utils/asyncHandler';

export const getMyNotifications = asyncHandler(async (req: Request, res: Response) => {
  const notifications = await Notification.find({ user: req.user!.id })
    .sort({ createdAt: -1 })
    .limit(30);
  res.status(200).json({ success: true, data: notifications });
});

export const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user!.id },
    { $set: { isRead: true } }
  );
  res.status(200).json({ success: true, data: { updated: true } });
});

export const markAllAsRead = asyncHandler(async (req: Request, res: Response) => {
  await Notification.updateMany({ user: req.user!.id, isRead: false }, { $set: { isRead: true } });
  res.status(200).json({ success: true, data: { updated: true } });
});
