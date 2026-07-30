import { Router } from 'express';
import * as supplierController from '../controllers/supplier.controller.js';
import auth from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { createSupplierSchema, updateSupplierSchema } from '../validators/supplier.validator.js';

const router = Router();

router.get('/', auth, supplierController.getAll);
router.get('/:id', auth, supplierController.getById);
router.post('/', auth, authorize('admin', 'warehouse_staff'), validate(createSupplierSchema), supplierController.create);
router.put('/:id', auth, authorize('admin', 'warehouse_staff'), validate(updateSupplierSchema), supplierController.update);
router.delete('/:id', auth, authorize('admin'), supplierController.remove);

export default router;
