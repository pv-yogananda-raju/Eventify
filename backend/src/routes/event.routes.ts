import { Router } from 'express';
import * as eventController from '../controllers/event.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createEventSchema,
  rejectEventSchema,
  updateEventSchema,
} from '../validators/event.validator';

const router = Router();

// Public event discovery
router.get('/', eventController.getPublicEvents);
router.get('/organizer/my-events', authenticate, authorize('organizer', 'admin'), eventController.getMyEvents);
router.get('/:id', eventController.getEvent);

// Organizer & Admin event management
router.post(
  '/',
  authenticate,
  authorize('organizer', 'admin'),
  validate(createEventSchema),
  eventController.createEvent
);
router.put(
  '/:id',
  authenticate,
  authorize('organizer', 'admin'),
  validate(updateEventSchema),
  eventController.updateEvent
);
router.delete('/:id', authenticate, authorize('organizer', 'admin'), eventController.deleteEvent);

// Workflow state transitions
router.post('/:id/submit', authenticate, authorize('organizer', 'admin'), eventController.submitEvent);
router.post('/:id/publish', authenticate, authorize('organizer', 'admin'), eventController.publishEvent);
router.post('/:id/cancel', authenticate, authorize('organizer', 'admin'), eventController.cancelEvent);
router.post('/:id/approve', authenticate, authorize('admin'), eventController.approveEvent);
router.post(
  '/:id/reject',
  authenticate,
  authorize('admin'),
  validate(rejectEventSchema),
  eventController.rejectEvent
);

export default router;
