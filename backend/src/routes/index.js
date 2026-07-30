import { Router } from 'express';
import authRoutes from './auth.routes.js';
import productRoutes from './product.routes.js';
import warehouseRoutes from './warehouse.routes.js';
import supplierRoutes from './supplier.routes.js';
import customerRoutes from './customer.routes.js';
import importOrderRoutes from './importOrder.routes.js';
import exportOrderRoutes from './exportOrder.routes.js';
import inventoryRoutes from './inventory.routes.js';
import stockAdjustmentRoutes from './stockAdjustment.routes.js';
import reportRoutes from './report.routes.js';
import alertRoutes from './alert.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/warehouses', warehouseRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/customers', customerRoutes);
router.use('/import-orders', importOrderRoutes);
router.use('/export-orders', exportOrderRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/stock-adjustments', stockAdjustmentRoutes);
router.use('/reports', reportRoutes);
router.use('/alerts', alertRoutes);

export default router;
