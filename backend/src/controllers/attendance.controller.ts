import { Request, Response } from 'express';
import * as attendanceService from '../services/attendance.service';
import { asyncHandler } from '../utils/asyncHandler';

export const checkIn = asyncHandler(async (req: Request, res: Response) => {
  const result = await attendanceService.verifyAndCheckIn(req.user!.id, req.user!.role, req.body);
  res.status(200).json({ success: true, data: result });
});

export const getEventAttendance = asyncHandler(async (req: Request, res: Response) => {
  const records = await attendanceService.getEventAttendanceList(
    String(req.params.eventId),
    req.user!.id,
    req.user!.role
  );
  res.status(200).json({ success: true, data: records });
});
