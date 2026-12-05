import { describe, expect, it } from 'vitest';
import { parseEnv } from '../../config/env.js';

describe('parseEnv', () => {
  it('mem-parse konfigurasi valid dan menerapkan nilai default', () => {
    const parsedEnv = parseEnv({
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_ANON_KEY: 'anon-key-example',
      GEMINI_API_KEY: 'gemini-key-example',
    });

    expect(parsedEnv.PORT).toBe(4000);
    expect(parsedEnv.NODE_ENV).toBe('development');
    expect(parsedEnv.CORS_ORIGIN).toBe('http://localhost:5173');
    expect(parsedEnv.COOKIE_SAME_SITE).toBe('lax');
    expect(parsedEnv.GEMINI_MODEL).toBe('gemini-2.5-flash');
  });

  it('menerima SUPABASE_PUBLISHABLE_KEY dan SUPABASE_SECRET_KEY', () => {
    const parsedEnv = parseEnv({
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
      SUPABASE_SECRET_KEY: 'sb_secret_example',
      GEMINI_API_KEY: 'gemini-key-example',
    });

    expect(parsedEnv.SUPABASE_ANON_KEY).toBe('sb_publishable_example');
    expect(parsedEnv.SUPABASE_SECRET_KEY).toBe('sb_secret_example');
  });

  it('melempar error ketika variabel wajib tidak diisi atau URL tidak valid', () => {
    expect(() =>
      parseEnv({
        SUPABASE_URL: 'bukan-url',
      }),
    ).toThrow(/Konfigurasi environment tidak valid/);
  });
});
