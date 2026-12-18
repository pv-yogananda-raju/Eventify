import { Router } from 'express';
import * as attendanceController from '../controllers/attendance.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { checkInSchema } from '../validators/booking.validator';

const router = Router();

router.post(
  '/check-in',
  authenticate,
  authorize('organizer', 'admin'),
  validate(checkInSchema),
  attendanceController.checkIn
);
router.get(
  '/event/:eventId',
  authenticate,
  authorize('organizer', 'admin'),
  attendanceController.getEventAttendance
);

export default router;
