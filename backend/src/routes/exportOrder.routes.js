import { Router } from 'express';
import * as exportOrderController from '../controllers/exportOrder.controller.js';
import auth from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { createExportOrderSchema } from '../validators/order.validator.js';

const router = Router();

router.get('/', auth, exportOrderController.getAll);
router.get('/:id', auth, exportOrderController.getById);
router.get('/:id/pdf', auth, exportOrderController.exportPDF);
router.post('/', auth, authorize('admin', 'warehouse_staff'), validate(createExportOrderSchema), exportOrderController.create);
router.patch('/:id/approve', auth, authorize('admin'), exportOrderController.approve);
router.patch('/:id/reject', auth, authorize('admin'), exportOrderController.reject);

export default router;
