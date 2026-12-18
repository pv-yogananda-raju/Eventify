import { Request, Response } from 'express';
import * as analyticsService from '../services/analytics.service';
import { asyncHandler } from '../utils/asyncHandler';

export const getAdminStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await analyticsService.getAdminDashboardStats();
  res.status(200).json({ success: true, data: stats });
});

export const getOrganizerStats = asyncHandler(async (req: Request, res: Response) => {
  const stats = await analyticsService.getOrganizerDashboardStats(req.user!.id);
  res.status(200).json({ success: true, data: stats });
});

export const getParticipantStats = asyncHandler(async (req: Request, res: Response) => {
  const stats = await analyticsService.getParticipantDashboardStats(req.user!.id);
  res.status(200).json({ success: true, data: stats });
});

export const exportParticipants = asyncHandler(async (req: Request, res: Response) => {
  const csv = await analyticsService.exportParticipantsCsv(
    req.user!.id,
    req.user!.role,
    req.query.eventId as string | undefined
  );
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="eventify-participants.csv"');
  res.status(200).send(csv);
});
