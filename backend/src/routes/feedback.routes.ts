import { Router } from 'express';
import * as feedbackController from '../controllers/feedback.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createFeedbackSchema } from '../validators/feedback.validator';

const router = Router();

router.get('/event/:eventId', feedbackController.getEventFeedback);
router.get('/my', authenticate, feedbackController.getMyFeedback);
router.post('/', authenticate, validate(createFeedbackSchema), feedbackController.submitFeedback);

export default router;
