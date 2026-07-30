import { z } from 'zod';

export const createSupplierSchema = z.object({
  name: z.string().min(1, 'Tên nhà cung cấp là bắt buộc'),
  contact: z.string().optional().default(''),
  phone: z.string().optional().default(''),
  email: z.string().email('Email không hợp lệ').optional().or(z.literal('')).default(''),
  address: z.string().optional().default(''),
  debt: z.number().optional().default(0),
});

export const updateSupplierSchema = createSupplierSchema.partial();
