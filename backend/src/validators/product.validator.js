import { z } from 'zod';

export const createProductSchema = z.object({
  sku: z.string().min(1, 'Mã SKU là bắt buộc').transform(v => v.toUpperCase()),
  name: z.string().min(1, 'Tên sản phẩm là bắt buộc').max(200),
  category: z.string().optional().default(''),
  unit: z.string().min(1, 'Đơn vị tính là bắt buộc'),
  minStock: z.number().min(0).optional().default(10),
  importPrice: z.number().min(0).optional().default(0),
  exportPrice: z.number().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const updateProductSchema = createProductSchema.partial();
