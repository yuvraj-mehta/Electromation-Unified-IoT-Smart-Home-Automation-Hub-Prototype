import { z } from 'zod';

export const updateMeSchema = z.object({
  firstname: z.string().optional(),
  lastname: z.string().optional(),
  birthdate: z.string().optional(),
  language: z.string().optional(),
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z.string().min(6, 'New password must be at least 6 characters long'),
});

export const addEmailSchema = z.object({
  email: z.string().email('Invalid email address'),
});
