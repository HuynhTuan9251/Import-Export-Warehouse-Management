import { Router } from 'express';
import * as stockAdjustmentController from '../controllers/stockAdjustment.controller.js';
import auth from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { createStockAdjustmentSchema } from '../validators/stockAdjustment.validator.js';

const router = Router();

router.get('/', auth, stockAdjustmentController.getAll);
router.post('/', auth, authorize('admin', 'warehouse_staff'), validate(createStockAdjustmentSchema), stockAdjustmentController.create);
router.patch('/:id/approve', auth, authorize('admin'), stockAdjustmentController.approve);

export default router;
