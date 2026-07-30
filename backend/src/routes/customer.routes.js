import { Router } from 'express';
import * as customerController from '../controllers/customer.controller.js';
import auth from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { createCustomerSchema, updateCustomerSchema } from '../validators/customer.validator.js';

const router = Router();

router.get('/', auth, customerController.getAll);
router.get('/:id', auth, customerController.getById);
router.post('/', auth, authorize('admin', 'warehouse_staff'), validate(createCustomerSchema), customerController.create);
router.put('/:id', auth, authorize('admin', 'warehouse_staff'), validate(updateCustomerSchema), customerController.update);
router.delete('/:id', auth, authorize('admin'), customerController.remove);

export default router;
