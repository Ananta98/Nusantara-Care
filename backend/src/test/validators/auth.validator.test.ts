import { describe, expect, it } from 'vitest';
import { loginBodySchema, registerBodySchema } from '../../validators/auth.validator.js';

describe('auth.validator', () => {
  describe('registerBodySchema', () => {
    it('menerima payload registrasi valid dan menormalisasi email & nama', () => {
      const parsed = registerBodySchema.safeParse({
        full_name: '  Siti Rahmawati  ',
        email: '  Siti.Rahma@Email.ID  ',
        password: 'password123',
      });

      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data).toEqual({
          full_name: 'Siti Rahmawati',
          email: 'siti.rahma@email.id',
          password: 'password123',
        });
      }
    });

    it('menolak nama terlalu pendek, email tidak valid, dan password kurang dari 6 karakter', () => {
      const parsed = registerBodySchema.safeParse({
        full_name: 'A',
        email: 'bukan-email',
        password: '123',
      });

      expect(parsed.success).toBe(false);
      if (!parsed.success) {
        const fields = parsed.error.issues.map((issue) => issue.path.join('.'));
        expect(fields).toEqual(['full_name', 'email', 'password']);
      }
    });

    it('menolak password lebih dari 72 karakter', () => {
      const parsed = registerBodySchema.safeParse({
        full_name: 'Budi Santoso',
        email: 'budi@email.id',
        password: 'a'.repeat(73),
      });

      expect(parsed.success).toBe(false);
    });
  });

  describe('loginBodySchema', () => {
    it('menerima payload login valid dan menormalisasi email', () => {
      const parsed = loginBodySchema.safeParse({
        email: ' Budi@Email.ID ',
        password: 'password123',
      });

      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data).toEqual({
          email: 'budi@email.id',
          password: 'password123',
        });
      }
    });

    it('menolak email tidak valid atau password terlalu pendek', () => {
      const parsed = loginBodySchema.safeParse({
        email: 'salah',
        password: '123',
      });

      expect(parsed.success).toBe(false);
    });
  });
});
