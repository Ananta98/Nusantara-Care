import type { SupabaseClient } from '@supabase/supabase-js';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../app.js';
import { resetCachedEnvForTests } from '../../config/env.js';
import type { AuthServiceDependencies } from '../../services/auth.service.js';
import { ACCESS_TOKEN_COOKIE_NAME, REFRESH_TOKEN_COOKIE_NAME } from '../../utils/cookies.js';

const MOCK_USER_ID = '11111111-2222-4333-8444-555555555555';

const MOCK_PROFILE_ROW = {
  id: MOCK_USER_ID,
  full_name: 'Siti Rahmawati',
  email: 'siti@email.id',
  role: 'user',
  disclaimer_accepted_at: null,
  created_at: '2026-12-04T10:00:00.000Z',
};

interface MockSupabaseControls {
  readonly adminCreateUser: ReturnType<typeof vi.fn>;
  readonly signInWithPassword: ReturnType<typeof vi.fn>;
  readonly getUser: ReturnType<typeof vi.fn>;
  readonly refreshSession: ReturnType<typeof vi.fn>;
  readonly signOut: ReturnType<typeof vi.fn>;
  readonly insertProfileSingle: ReturnType<typeof vi.fn>;
  readonly selectProfileMaybeSingle: ReturnType<typeof vi.fn>;
  readonly createUserClientSpy: ReturnType<typeof vi.fn>;
}

function createMockAuthDependencies(): {
  readonly dependencies: AuthServiceDependencies;
  readonly controls: MockSupabaseControls;
} {
  const adminCreateUser = vi.fn();
  const signInWithPassword = vi.fn();
  const getUser = vi.fn();
  const refreshSession = vi.fn();
  const signOut = vi.fn().mockResolvedValue({ error: null });
  const insertProfileSingle = vi.fn().mockResolvedValue({
    data: MOCK_PROFILE_ROW,
    error: null,
  });
  const selectProfileMaybeSingle = vi.fn().mockResolvedValue({
    data: MOCK_PROFILE_ROW,
    error: null,
  });

  const anonClient = {
    auth: {
      signInWithPassword,
      getUser,
      refreshSession,
    },
  } as unknown as SupabaseClient;

  const adminClient = {
    auth: {
      admin: {
        createUser: adminCreateUser,
      },
    },
  } as unknown as SupabaseClient;

  const createUserClientSpy = vi.fn((_accessToken: string): SupabaseClient => {
    return {
      auth: {
        signOut,
      },
      from: vi.fn(() => ({
        insert: vi.fn(() => ({
          select: vi.fn(() => ({
            single: insertProfileSingle,
          })),
        })),
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            maybeSingle: selectProfileMaybeSingle,
          })),
        })),
      })),
    } as unknown as SupabaseClient;
  });

  return {
    dependencies: {
      createAnonClient: () => anonClient,
      createUserClient: createUserClientSpy,
      createAdminClient: () => adminClient,
    },
    controls: {
      adminCreateUser,
      signInWithPassword,
      getUser,
      refreshSession,
      signOut,
      insertProfileSingle,
      selectProfileMaybeSingle,
      createUserClientSpy,
    },
  };
}

function extractSetCookieHeaders(headerValue: string | string[] | undefined): string[] {
  if (Array.isArray(headerValue)) {
    return headerValue;
  }
  if (typeof headerValue === 'string') {
    return [headerValue];
  }
  return [];
}

describe('Auth routes (/api/auth/*)', () => {
  beforeEach(() => {
    resetCachedEnvForTests();
    process.env.NODE_ENV = 'test';
    process.env.COOKIE_SAME_SITE = 'lax';
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'anon-test-key';
    process.env.GEMINI_API_KEY = 'gemini-test-key';
  });

  describe('POST /api/auth/register', () => {
    it('mengembalikan 201, DTO profil aman, dan mengatur HttpOnly cookies tanpa provider email', async () => {
      const { dependencies, controls } = createMockAuthDependencies();
      controls.adminCreateUser.mockResolvedValueOnce({
        data: {
          user: {
            id: MOCK_USER_ID,
            email: MOCK_PROFILE_ROW.email,
          },
        },
        error: null,
      });
      controls.signInWithPassword.mockResolvedValueOnce({
        data: {
          user: {
            id: MOCK_USER_ID,
            email: MOCK_PROFILE_ROW.email,
          },
          session: {
            access_token: 'access-token-register',
            refresh_token: 'refresh-token-register',
          },
        },
        error: null,
      });

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: dependencies,
      });

      const response = await request(app).post('/api/auth/register').send({
        full_name: 'Siti Rahmawati',
        email: 'siti@email.id',
        password: 'password123',
      });

      expect(response.status).toBe(201);
      expect(controls.adminCreateUser).toHaveBeenCalledWith({
        email: 'siti@email.id',
        password: 'password123',
        email_confirm: true,
        user_metadata: {
          full_name: 'Siti Rahmawati',
        },
      });
      expect(response.body).toEqual({
        success: true,
        message: 'Registrasi berhasil',
        data: { user: MOCK_PROFILE_ROW },
      });

      // Pastikan token tidak bocor di JSON body
      expect(JSON.stringify(response.body)).not.toContain('access-token-register');
      expect(JSON.stringify(response.body)).not.toContain('refresh-token-register');

      const cookies = extractSetCookieHeaders(response.headers['set-cookie']);
      expect(
        cookies.some(
          (cookie) =>
            cookie.includes(`${ACCESS_TOKEN_COOKIE_NAME}=access-token-register`) &&
            cookie.includes('HttpOnly') &&
            cookie.includes('SameSite=Lax'),
        ),
      ).toBe(true);
      expect(
        cookies.some(
          (cookie) =>
            cookie.includes(`${REFRESH_TOKEN_COOKIE_NAME}=refresh-token-register`) &&
            cookie.includes('HttpOnly') &&
            cookie.includes('SameSite=Lax'),
        ),
      ).toBe(true);
    });

    it('mengembalikan 400 dengan field errors ketika input tidak valid', async () => {
      const { dependencies } = createMockAuthDependencies();
      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: dependencies,
      });

      const response = await request(app).post('/api/auth/register').send({
        full_name: 'A',
        email: 'tidak-valid',
        password: '123',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(Array.isArray(response.body.errors)).toBe(true);
    });

    it('mengembalikan 409 ketika email sudah terdaftar', async () => {
      const { dependencies, controls } = createMockAuthDependencies();
      controls.adminCreateUser.mockResolvedValueOnce({
        data: { user: null },
        error: {
          message: 'A user with this email address has already been registered',
          code: 'email_exists',
        },
      });

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: dependencies,
      });

      const response = await request(app).post('/api/auth/register').send({
        full_name: 'Siti Rahmawati',
        email: 'siti@email.id',
        password: 'password123',
      });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        success: false,
        message: 'Email sudah terdaftar',
      });
    });
  });

  describe('POST /api/auth/login', () => {
    it('mengembalikan 200, profil user, dan menyimpan token pada HttpOnly cookies', async () => {
      const { dependencies, controls } = createMockAuthDependencies();
      controls.signInWithPassword.mockResolvedValueOnce({
        data: {
          user: { id: MOCK_USER_ID, email: MOCK_PROFILE_ROW.email, user_metadata: {} },
          session: {
            access_token: 'access-token-login',
            refresh_token: 'refresh-token-login',
          },
        },
        error: null,
      });

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: dependencies,
      });

      const response = await request(app).post('/api/auth/login').send({
        email: 'siti@email.id',
        password: 'password123',
      });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: 'Login berhasil',
        data: { user: MOCK_PROFILE_ROW },
      });

      const cookies = extractSetCookieHeaders(response.headers['set-cookie']);
      expect(
        cookies.some(
          (cookie) =>
            cookie.includes(`${ACCESS_TOKEN_COOKIE_NAME}=access-token-login`) &&
            cookie.includes('HttpOnly'),
        ),
      ).toBe(true);
      expect(
        cookies.some(
          (cookie) =>
            cookie.includes(`${REFRESH_TOKEN_COOKIE_NAME}=refresh-token-login`) &&
            cookie.includes('HttpOnly'),
        ),
      ).toBe(true);
    });

    it('mengembalikan 401 ketika kredensial salah', async () => {
      const { dependencies, controls } = createMockAuthDependencies();
      controls.signInWithPassword.mockResolvedValueOnce({
        data: { user: null, session: null },
        error: { message: 'Invalid login credentials', code: 'invalid_credentials' },
      });

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: dependencies,
      });

      const response = await request(app).post('/api/auth/login').send({
        email: 'siti@email.id',
        password: 'password-salah',
      });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        success: false,
        message: 'Email atau password salah',
      });
    });
  });

  describe('GET /api/auth/me (middleware requireAuth)', () => {
    it('mengembalikan 401 dan membersihkan cookie ketika tidak ada cookie token', async () => {
      const { dependencies } = createMockAuthDependencies();
      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: dependencies,
      });

      const response = await request(app).get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        success: false,
        message: 'Sesi tidak valid, silakan login kembali',
      });
    });

    it('mengembalikan 200 dengan profil pengguna ketika nc_access_token valid', async () => {
      const { dependencies, controls } = createMockAuthDependencies();
      controls.getUser.mockResolvedValueOnce({
        data: { user: { id: MOCK_USER_ID, email: MOCK_PROFILE_ROW.email } },
        error: null,
      });

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: dependencies,
      });

      const response = await request(app)
        .get('/api/auth/me')
        .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-access-token`]);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: 'Profil berhasil diambil',
        data: { user: MOCK_PROFILE_ROW },
      });
      expect(controls.getUser).toHaveBeenCalledWith('valid-access-token');
      expect(controls.createUserClientSpy).toHaveBeenCalledWith('valid-access-token');
    });

    it('me-refresh sesi menggunakan nc_refresh_token saat access token kedaluwarsa dan memperbarui cookie', async () => {
      const { dependencies, controls } = createMockAuthDependencies();
      controls.getUser.mockResolvedValueOnce({
        data: { user: null },
        error: { message: 'JWT expired' },
      });
      controls.refreshSession.mockResolvedValueOnce({
        data: {
          user: { id: MOCK_USER_ID, email: MOCK_PROFILE_ROW.email },
          session: {
            access_token: 'new-access-token',
            refresh_token: 'new-refresh-token',
          },
        },
        error: null,
      });

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: dependencies,
      });

      const response = await request(app)
        .get('/api/auth/me')
        .set('Cookie', [
          `${ACCESS_TOKEN_COOKIE_NAME}=expired-access-token`,
          `${REFRESH_TOKEN_COOKIE_NAME}=valid-refresh-token`,
        ]);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: 'Profil berhasil diambil',
        data: { user: MOCK_PROFILE_ROW },
      });

      const cookies = extractSetCookieHeaders(response.headers['set-cookie']);
      expect(
        cookies.some((cookie) => cookie.includes(`${ACCESS_TOKEN_COOKIE_NAME}=new-access-token`)),
      ).toBe(true);
      expect(
        cookies.some((cookie) => cookie.includes(`${REFRESH_TOKEN_COOKIE_NAME}=new-refresh-token`)),
      ).toBe(true);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('mencabut sesi, menghapus kedua cookie token, dan mengembalikan 200', async () => {
      const { dependencies, controls } = createMockAuthDependencies();
      controls.getUser.mockResolvedValueOnce({
        data: { user: { id: MOCK_USER_ID, email: MOCK_PROFILE_ROW.email } },
        error: null,
      });

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: dependencies,
      });

      const response = await request(app)
        .post('/api/auth/logout')
        .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-access-token`]);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: 'Logout berhasil',
        data: null,
      });
      expect(controls.signOut).toHaveBeenCalledWith({ scope: 'local' });

      const cookies = extractSetCookieHeaders(response.headers['set-cookie']);
      expect(
        cookies.some(
          (cookie) =>
            cookie.includes(`${ACCESS_TOKEN_COOKIE_NAME}=;`) &&
            cookie.includes('Expires=Thu, 01 Jan 1970 00:00:00 GMT'),
        ),
      ).toBe(true);
      expect(
        cookies.some(
          (cookie) =>
            cookie.includes(`${REFRESH_TOKEN_COOKIE_NAME}=;`) &&
            cookie.includes('Expires=Thu, 01 Jan 1970 00:00:00 GMT'),
        ),
      ).toBe(true);
    });

    it('mengembalikan 401 dan tetap menghapus cookie saat dipanggil tanpa token valid', async () => {
      const { dependencies } = createMockAuthDependencies();
      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: dependencies,
      });

      const response = await request(app).post('/api/auth/logout');

      expect(response.status).toBe(401);
      const cookies = extractSetCookieHeaders(response.headers['set-cookie']);
      expect(
        cookies.some(
          (cookie) =>
            cookie.includes(`${ACCESS_TOKEN_COOKIE_NAME}=;`) &&
            cookie.includes('Expires=Thu, 01 Jan 1970 00:00:00 GMT'),
        ),
      ).toBe(true);
    });
  });
});
