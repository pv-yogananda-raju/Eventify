import { Router } from 'express';
import * as analyticsController from '../controllers/analytics.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/admin', authenticate, authorize('admin'), analyticsController.getAdminStats);
router.get('/organizer', authenticate, authorize('organizer', 'admin'), analyticsController.getOrganizerStats);
router.get('/participant', authenticate, analyticsController.getParticipantStats);
router.get(
  '/export/participants',
  authenticate,
  authorize('organizer', 'admin'),
  analyticsController.exportParticipants
);

export default router;
