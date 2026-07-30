import { z } from 'zod';

export const createStockAdjustmentSchema = z.object({
  warehouseId: z.string().min(1, 'Kho là bắt buộc'),
  productId: z.string().min(1, 'Sản phẩm là bắt buộc'),
  actualQty: z.number().min(0, 'Số lượng thực tế phải >= 0'),
  reason: z.string().optional().default(''),
});
