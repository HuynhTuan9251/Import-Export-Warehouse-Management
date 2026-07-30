import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';
import auth from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { createProductSchema, updateProductSchema } from '../validators/product.validator.js';

const router = Router();

router.get('/', auth, productController.getAll);
router.get('/categories', auth, productController.getCategories);
router.get('/:id', auth, productController.getById);
router.post('/', auth, authorize('admin', 'warehouse_staff'), validate(createProductSchema), productController.create);
router.put('/:id', auth, authorize('admin', 'warehouse_staff'), validate(updateProductSchema), productController.update);
router.delete('/:id', auth, authorize('admin'), productController.remove);

export default router;
