import { Router } from 'express';
import * as alertController from '../controllers/alert.controller.js';
import auth from '../middleware/auth.js';

const router = Router();

router.get('/low-stock', auth, alertController.getLowStockAlerts);

export default router;
