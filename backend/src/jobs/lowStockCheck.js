import cron from 'node-cron';
import * as alertService from '../services/alert.service.js';

/**
 * Cron job to check low stock every hour.
 * Logs warnings to console.
 */
export const startLowStockCheck = () => {
  // Run every hour at minute 0
  cron.schedule('0 * * * *', async () => {
    try {
      console.log('🔍 [CRON] Checking low stock levels...');
      const alerts = await alertService.getLowStockAlerts();

      if (alerts.length > 0) {
        console.log(`⚠️  [CRON] ${alerts.length} sản phẩm dưới mức tồn kho tối thiểu:`);
        alerts.forEach(a => {
          console.log(`   - ${a.product.sku} (${a.product.name}): ${a.currentStock}/${a.product.minStock} ${a.product.unit}`);
        });
      } else {
        console.log('✅ [CRON] Tất cả sản phẩm đều trên mức tồn kho tối thiểu.');
      }
    } catch (error) {
      console.error('❌ [CRON] Low stock check error:', error.message);
    }
  });

  console.log('📅 [CRON] Low stock check scheduled (every hour)');
};
