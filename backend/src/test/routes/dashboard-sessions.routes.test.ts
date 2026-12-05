import type { SupabaseClient } from '@supabase/supabase-js';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../app.js';
import { resetCachedEnvForTests } from '../../config/env.js';
import type { AuthServiceDependencies } from '../../services/auth.service.js';
import { POPULAR_FAQ_TOPICS } from '../../services/dashboard.service.js';
import type { SessionServiceDependencies } from '../../services/session.service.js';
import { ACCESS_TOKEN_COOKIE_NAME } from '../../utils/cookies.js';

const MOCK_USER_ID = '11111111-2222-4333-8444-555555555555';
const MOCK_SESSION_ID = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
const MOCK_MESSAGE_ID_1 = '12345678-1234-4123-8123-123456789001';
const MOCK_MESSAGE_ID_2 = '12345678-1234-4123-8123-123456789002';

const MOCK_PROFILE_ROW = {
  id: MOCK_USER_ID,
  full_name: 'Ananta Kusuma P',
  email: 'ananta99@email.com',
  role: 'user',
  disclaimer_accepted_at: null,
  created_at: '2026-12-04T10:00:00.000Z',
};

const MOCK_SESSION_ROW = {
  id: MOCK_SESSION_ID,
  title: 'Demam ringan sejak tadi malam',
  created_at: '2026-12-04T10:00:00.000Z',
  updated_at: '2026-12-04T10:15:00.000Z',
};

const MOCK_MESSAGE_ROWS = [
  {
    id: MOCK_MESSAGE_ID_1,
    session_id: MOCK_SESSION_ID,
    role: 'user',
    content: 'Saya demam ringan sejak tadi malam.',
    is_emergency: false,
    sources: [],
    feedback: null,
    created_at: '2026-12-04T10:00:00.000Z',
  },
  {
    id: MOCK_MESSAGE_ID_2,
    session_id: MOCK_SESSION_ID,
    role: 'assistant',
    content: 'Pastikan tubuh cukup istirahat dan minum air putih hangat secara teratur.',
    is_emergency: false,
    sources: [{ title: 'Panduan Demam Dewasa', reference: 'Kemenkes RI' }],
    feedback: 'up',
    created_at: '2026-12-04T10:01:00.000Z',
  },
];

function createAuthenticatedDependencies(): AuthServiceDependencies {
  const anonClient = {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: MOCK_USER_ID, email: MOCK_PROFILE_ROW.email } },
        error: null,
      }),
    },
  } as unknown as SupabaseClient;

  const userProfileClient = {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: vi.fn().mockResolvedValue({
            data: MOCK_PROFILE_ROW,
            error: null,
          }),
        })),
      })),
    })),
  } as unknown as SupabaseClient;

  return {
    createAnonClient: () => anonClient,
    createUserClient: () => userProfileClient,
    createAdminClient: () => anonClient,
  };
}

describe('Dashboard & Sessions routes (/api/dashboard/*, /api/sessions/*)', () => {
  beforeEach(() => {
    resetCachedEnvForTests();
    process.env.NODE_ENV = 'test';
    process.env.COOKIE_SAME_SITE = 'lax';
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'anon-test-key';
    process.env.GEMINI_API_KEY = 'gemini-test-key';
  });

  describe('GET /api/dashboard/summary', () => {
    it('mengembalikan 401 ketika tidak memiliki cookie sesi', async () => {
      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: createAuthenticatedDependencies(),
      });

      const response = await request(app).get('/api/dashboard/summary');
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('mengembalikan 200 dengan total_sessions, recent_sessions, dan popular_topics', async () => {
      const sessionClient = {
        from: vi.fn((tableName: string) => {
          if (tableName === 'chat_sessions') {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  order: vi.fn(() => ({
                    limit: vi.fn().mockResolvedValue({
                      data: [MOCK_SESSION_ROW],
                      count: 3,
                      error: null,
                    }),
                  })),
                })),
              })),
            };
          }

          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                in: vi.fn(() => ({
                  order: vi.fn().mockResolvedValue({
                    data: [
                      {
                        session_id: MOCK_SESSION_ID,
                        content: MOCK_MESSAGE_ROWS[1]?.content,
                        created_at: MOCK_MESSAGE_ROWS[1]?.created_at,
                      },
                      {
                        session_id: MOCK_SESSION_ID,
                        content: MOCK_MESSAGE_ROWS[0]?.content,
                        created_at: MOCK_MESSAGE_ROWS[0]?.created_at,
                      },
                    ],
                    error: null,
                  }),
                })),
              })),
            })),
          };
        }),
      } as unknown as SupabaseClient;

      const sessionDependencies: SessionServiceDependencies = {
        createUserClient: () => sessionClient,
      };

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: createAuthenticatedDependencies(),
        sessionDependencies,
      });

      const response = await request(app)
        .get('/api/dashboard/summary')
        .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`]);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: 'Ringkasan dashboard berhasil diambil',
        data: {
          total_sessions: 3,
          recent_sessions: [
            {
              id: MOCK_SESSION_ID,
              title: MOCK_SESSION_ROW.title,
              last_message_preview: MOCK_MESSAGE_ROWS[1]?.content,
              message_count: 2,
              created_at: MOCK_SESSION_ROW.created_at,
              updated_at: MOCK_SESSION_ROW.updated_at,
            },
          ],
          popular_topics: POPULAR_FAQ_TOPICS,
        },
      });
    });
  });

  describe('GET /api/sessions', () => {
    it('mengembalikan daftar sesi dan mendukung filter pencarian ?q=', async () => {
      const ilikeSpy = vi.fn().mockResolvedValue({
        data: [MOCK_SESSION_ROW],
        error: null,
      });

      const sessionClient = {
        from: vi.fn((tableName: string) => {
          if (tableName === 'chat_sessions') {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  order: vi.fn(() => ({
                    ilike: ilikeSpy,
                  })),
                })),
              })),
            };
          }

          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                in: vi.fn(() => ({
                  order: vi.fn().mockResolvedValue({
                    data: [
                      {
                        session_id: MOCK_SESSION_ID,
                        content: 'Ringkasan pesan terakhir',
                        created_at: '2026-12-04T10:01:00.000Z',
                      },
                    ],
                    error: null,
                  }),
                })),
              })),
            })),
          };
        }),
      } as unknown as SupabaseClient;

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: createAuthenticatedDependencies(),
        sessionDependencies: { createUserClient: () => sessionClient },
      });

      const response = await request(app)
        .get('/api/sessions?q=demam')
        .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`]);

      expect(response.status).toBe(200);
      expect(ilikeSpy).toHaveBeenCalledWith('title', '%demam%');
      expect(response.body.data.sessions).toHaveLength(1);
      expect(response.body.data.sessions[0]?.last_message_preview).toBe('Ringkasan pesan terakhir');
      expect(response.body.data.sessions[0]?.message_count).toBe(1);
    });
  });

  describe('GET /api/sessions/:sessionId/messages', () => {
    it('mengembalikan 400 ketika sessionId bukan UUID valid', async () => {
      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: createAuthenticatedDependencies(),
      });

      const response = await request(app)
        .get('/api/sessions/bukan-uuid/messages')
        .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`]);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('mengembalikan 404 ketika sesi tidak ditemukan atau bukan milik user', async () => {
      const sessionClient = {
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: null,
                  error: null,
                }),
              })),
            })),
          })),
        })),
      } as unknown as SupabaseClient;

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: createAuthenticatedDependencies(),
        sessionDependencies: { createUserClient: () => sessionClient },
      });

      const response = await request(app)
        .get(`/api/sessions/${MOCK_SESSION_ID}/messages`)
        .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`]);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        success: false,
        message: 'Sesi konsultasi tidak ditemukan',
      });
    });

    it('mengembalikan 200 dengan detail sesi dan riwayat pesan terurut', async () => {
      const sessionClient = {
        from: vi.fn((tableName: string) => {
          if (tableName === 'chat_sessions') {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  eq: vi.fn(() => ({
                    maybeSingle: vi.fn().mockResolvedValue({
                      data: MOCK_SESSION_ROW,
                      error: null,
                    }),
                  })),
                })),
              })),
            };
          }

          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                eq: vi.fn(() => ({
                  order: vi.fn().mockResolvedValue({
                    data: MOCK_MESSAGE_ROWS,
                    error: null,
                  }),
                })),
              })),
            })),
          };
        }),
      } as unknown as SupabaseClient;

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: createAuthenticatedDependencies(),
        sessionDependencies: { createUserClient: () => sessionClient },
      });

      const response = await request(app)
        .get(`/api/sessions/${MOCK_SESSION_ID}/messages`)
        .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`]);

      expect(response.status).toBe(200);
      expect(response.body.data.session.id).toBe(MOCK_SESSION_ID);
      expect(response.body.data.session.message_count).toBe(2);
      expect(response.body.data.messages).toHaveLength(2);
      expect(response.body.data.messages[1]?.sender).toBe('assistant');
      expect(response.body.data.messages[1]?.sources).toEqual([
        { title: 'Panduan Demam Dewasa', source: 'Kemenkes RI' },
      ]);
    });
  });

  describe('DELETE /api/sessions/:sessionId', () => {
    it('menghapus sesi milik user dan mengembalikan 200', async () => {
      const eqUserSpy = vi.fn(() => ({
        select: vi.fn(() => ({
          maybeSingle: vi.fn().mockResolvedValue({
            data: { id: MOCK_SESSION_ID },
            error: null,
          }),
        })),
      }));

      const sessionClient = {
        from: vi.fn(() => ({
          delete: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: eqUserSpy,
            })),
          })),
        })),
      } as unknown as SupabaseClient;

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: createAuthenticatedDependencies(),
        sessionDependencies: { createUserClient: () => sessionClient },
      });

      const response = await request(app)
        .delete(`/api/sessions/${MOCK_SESSION_ID}`)
        .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`]);

      expect(response.status).toBe(200);
      expect(eqUserSpy).toHaveBeenCalledWith('user_id', MOCK_USER_ID);
      expect(response.body).toEqual({
        success: true,
        message: 'Sesi konsultasi berhasil dihapus',
        data: { id: MOCK_SESSION_ID },
      });
    });

    it('mengembalikan 404 ketika sesi tidak ditemukan saat hapus', async () => {
      const sessionClient = {
        from: vi.fn(() => ({
          delete: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                select: vi.fn(() => ({
                  maybeSingle: vi.fn().mockResolvedValue({
                    data: null,
                    error: null,
                  }),
                })),
              })),
            })),
          })),
        })),
      } as unknown as SupabaseClient;

      const app = createApp({
        corsOrigin: 'http://localhost:5173',
        authDependencies: createAuthenticatedDependencies(),
        sessionDependencies: { createUserClient: () => sessionClient },
      });

      const response = await request(app)
        .delete(`/api/sessions/${MOCK_SESSION_ID}`)
        .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`]);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        success: false,
        message: 'Sesi konsultasi tidak ditemukan',
      });
    });
  });
});
