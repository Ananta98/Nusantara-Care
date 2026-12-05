import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema, updateProfileSchema } from '../../schemas/auth.schema';

describe('auth.schema', () => {
  it('menerima input registrasi yang valid dan melakukan trim', () => {
    const parsedRegister = registerSchema.safeParse({
      full_name: '  Budi Santoso  ',
      email: '  budi@nusantaracare.id  ',
      password: 'password123',
    });

    expect(parsedRegister.success).toBe(true);
    if (parsedRegister.success) {
      expect(parsedRegister.data.full_name).toBe('Budi Santoso');
      expect(parsedRegister.data.email).toBe('budi@nusantaracare.id');
    }
  });

  it('menolak nama kurang dari 2 karakter dan password kurang dari 6 karakter', () => {
    const parsedRegister = registerSchema.safeParse({
      full_name: 'A',
      email: 'bukan-email',
      password: '123',
    });

    expect(parsedRegister.success).toBe(false);
    if (!parsedRegister.success) {
      const errorMessages = parsedRegister.error.issues.map((issue) => issue.message);
      expect(errorMessages).toContain('Nama minimal 2 karakter');
      expect(errorMessages).toContain('Format email tidak valid');
      expect(errorMessages).toContain('Password minimal 6 karakter');
    }
  });

  it('memvalidasi loginSchema dan updateProfileSchema sesuai batas karakter', () => {
    expect(
      loginSchema.safeParse({ email: 'siti@example.com', password: 'secret' }).success,
    ).toBe(true);
    expect(updateProfileSchema.safeParse({ full_name: 'Siti Rahayu' }).success).toBe(true);
    expect(updateProfileSchema.safeParse({ full_name: ' '.repeat(5) }).success).toBe(false);
  });
});
