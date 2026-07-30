import { Router } from 'express';
import * as warehouseController from '../controllers/warehouse.controller.js';
import auth from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { createWarehouseSchema, updateWarehouseSchema } from '../validators/warehouse.validator.js';

const router = Router();

router.get('/', auth, warehouseController.getAll);
router.get('/:id', auth, warehouseController.getById);
router.post('/', auth, authorize('admin', 'warehouse_staff'), validate(createWarehouseSchema), warehouseController.create);
router.put('/:id', auth, authorize('admin', 'warehouse_staff'), validate(updateWarehouseSchema), warehouseController.update);
router.delete('/:id', auth, authorize('admin'), warehouseController.remove);

export default router;
