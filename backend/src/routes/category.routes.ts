import { Router } from 'express';
import * as categoryController from '../controllers/category.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { categorySchema } from '../validators/feedback.validator';

const router = Router();

router.get('/', categoryController.listCategories);
router.post('/', authenticate, authorize('admin'), validate(categorySchema), categoryController.createCategory);
router.put('/:id', authenticate, authorize('admin'), validate(categorySchema.partial()), categoryController.updateCategory);
router.delete('/:id', authenticate, authorize('admin'), categoryController.deleteCategory);

export default router;
