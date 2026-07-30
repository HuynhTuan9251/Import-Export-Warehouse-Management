import { Router } from 'express';
import * as importOrderController from '../controllers/importOrder.controller.js';
import auth from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { createImportOrderSchema } from '../validators/order.validator.js';

const router = Router();

router.get('/', auth, importOrderController.getAll);
router.get('/:id', auth, importOrderController.getById);
router.get('/:id/pdf', auth, importOrderController.exportPDF);
router.post('/', auth, authorize('admin', 'warehouse_staff'), validate(createImportOrderSchema), importOrderController.create);
router.patch('/:id/approve', auth, authorize('admin'), importOrderController.approve);
router.patch('/:id/reject', auth, authorize('admin'), importOrderController.reject);

export default router;
