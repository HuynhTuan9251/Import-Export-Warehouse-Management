import { Router } from 'express';
import * as reportController from '../controllers/report.controller.js';
import auth from '../middleware/auth.js';

const router = Router();

router.get('/stats', auth, reportController.getStats);
router.get('/top-products', auth, reportController.getTopProducts);
router.get('/export-excel', auth, reportController.exportExcel);

export default router;
