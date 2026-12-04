import { z } from 'zod';

export const registerBodySchema = z.object({
  full_name: z
    .string({ error: 'Nama lengkap wajib diisi' })
    .trim()
    .min(2, 'Nama minimal 2 karakter')
    .max(100, 'Nama maksimal 100 karakter'),
  email: z
    .string({ error: 'Email wajib diisi' })
    .trim()
    .toLowerCase()
    .email('Format email tidak valid'),
  password: z
    .string({ error: 'Password wajib diisi' })
    .min(6, 'Password minimal 6 karakter')
    .max(72, 'Password maksimal 72 karakter'),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;

export const loginBodySchema = z.object({
  email: z
    .string({ error: 'Email wajib diisi' })
    .trim()
    .toLowerCase()
    .email('Format email tidak valid'),
  password: z
    .string({ error: 'Password wajib diisi' })
    .min(6, 'Password minimal 6 karakter'),
});

export type LoginBody = z.infer<typeof loginBodySchema>;
