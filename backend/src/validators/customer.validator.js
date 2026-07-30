import { z } from 'zod';

export const createCustomerSchema = z.object({
  name: z.string().min(1, 'Tên khách hàng là bắt buộc'),
  contact: z.string().optional().default(''),
  phone: z.string().optional().default(''),
  email: z.string().email('Email không hợp lệ').optional().or(z.literal('')).default(''),
  address: z.string().optional().default(''),
  debt: z.number().optional().default(0),
});

export const updateCustomerSchema = createCustomerSchema.partial();
