import { z } from 'zod';

const orderItemSchema = z.object({
  productId: z.string().min(1, 'productId là bắt buộc'),
  quantity: z.number().int().min(1, 'Số lượng tối thiểu là 1'),
  unitPrice: z.number().min(0, 'Đơn giá phải >= 0'),
});

export const createImportOrderSchema = z.object({
  supplierId: z.string().min(1, 'Nhà cung cấp là bắt buộc'),
  warehouseId: z.string().min(1, 'Kho nhập là bắt buộc'),
  items: z.array(orderItemSchema).min(1, 'Phải có ít nhất 1 sản phẩm'),
});

export const createExportOrderSchema = z.object({
  customerId: z.string().min(1, 'Khách hàng là bắt buộc'),
  warehouseId: z.string().min(1, 'Kho xuất là bắt buộc'),
  items: z.array(orderItemSchema).min(1, 'Phải có ít nhất 1 sản phẩm'),
});
