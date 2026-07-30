import { Router } from 'express';
import * as inventoryController from '../controllers/inventory.controller.js';
import auth from '../middleware/auth.js';

const router = Router();

router.get('/', auth, inventoryController.getInventory);
router.get('/summary', auth, inventoryController.getStockSummary);

export default router;
