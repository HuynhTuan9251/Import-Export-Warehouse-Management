import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().min(3, 'Username tối thiểu 3 ký tự').max(50),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  fullName: z.string().min(1, 'Họ tên là bắt buộc').max(100),
  role: z.enum(['admin', 'warehouse_staff', 'accountant']).optional(),
});

export const loginSchema = z.object({
  username: z.string().min(1, 'Username là bắt buộc'),
  password: z.string().min(1, 'Mật khẩu là bắt buộc'),
});
