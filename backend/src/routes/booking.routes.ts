import { Router } from 'express';
import * as bookingController from '../controllers/booking.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createBookingSchema } from '../validators/booking.validator';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize('participant', 'organizer', 'admin'),
  validate(createBookingSchema),
  bookingController.createBooking
);
router.get('/my-registrations', authenticate, bookingController.getMyRegistrations);
router.get('/my-tickets', authenticate, bookingController.getMyTickets);
router.get('/tickets/:id', authenticate, bookingController.getTicketById);
router.post('/:id/cancel', authenticate, bookingController.cancelBooking);
router.get(
  '/organizer/list',
  authenticate,
  authorize('organizer', 'admin'),
  bookingController.getOrganizerRegistrations
);

export default router;
