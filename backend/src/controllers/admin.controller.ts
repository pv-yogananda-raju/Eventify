import { Request, Response } from 'express';
import { User } from '../models/User';
import { Event } from '../models/Event';
import { Registration } from '../models/Registration';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    const q = String(req.query.search).trim();
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ];
  }

  const users = await User.find(filter)
    .select('name email role phone organizationName status createdAt')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: users });
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const { name, role, status, phone, organizationName } = req.body;
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { ...(name && { name }), ...(role && { role }), ...(status && { status }), ...(phone !== undefined && { phone }), ...(organizationName !== undefined && { organizationName }) } },
    { new: true, runValidators: true }
  ).select('name email role phone organizationName status createdAt');

  if (!user) throw new AppError('User not found.', 404);
  res.status(200).json({ success: true, data: user });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  if (req.params.id === req.user!.id) {
    throw new AppError('You cannot delete your own administrator account.', 400);
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new AppError('User not found.', 404);
  res.status(200).json({ success: true, data: { deleted: true } });
});

export const listAllEvents = asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.status = req.query.status;
  const events = await Event.find(filter)
    .populate('category', 'name slug color')
    .populate('organizer', 'name email organizationName')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: events });
});

export const listAllRegistrations = asyncHandler(async (_req: Request, res: Response) => {
  const registrations = await Registration.find()
    .populate('event', 'title eventDate city')
    .populate('participant', 'name email')
    .sort({ createdAt: -1 })
    .limit(200);
  res.status(200).json({ success: true, data: registrations });
});
