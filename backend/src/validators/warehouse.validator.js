import { z } from 'zod';

export const createWarehouseSchema = z.object({
  name: z.string().min(1, 'Tên kho là bắt buộc'),
  location: z.string().optional().default(''),
});

export const updateWarehouseSchema = createWarehouseSchema.partial();
