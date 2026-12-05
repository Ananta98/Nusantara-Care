import type { SupabaseClient } from '@supabase/supabase-js';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../app.js';
import { resetCachedEnvForTests } from '../../config/env.js';
import type { LlmClient } from '../../services/ai/llmClient.js';
import type { AuthServiceDependencies } from '../../services/auth.service.js';
import type { ChatServiceDependencies } from '../../services/chat.service.js';
import type { SessionServiceDependencies } from '../../services/session.service.js';
import { ACCESS_TOKEN_COOKIE_NAME } from '../../utils/cookies.js';

const MOCK_USER_ID = '11111111-2222-4333-8444-555555555555';
const MOCK_SESSION_ID = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
const MOCK_USER_MSG_ID = '12345678-1234-4123-8123-123456789001';
const MOCK_ASSISTANT_MSG_ID = '12345678-1234-4123-8123-123456789002';

function createMockAuthDeps(disclaimerAcceptedAt: string | null): AuthServiceDependencies {
  const anonClient = {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: MOCK_USER_ID, email: 'siti@email.id' } },
        error: null,
      }),
    },
  } as unknown as SupabaseClient;

  const userProfileClient = {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: vi.fn().mockResolvedValue({
            data: {
              id: MOCK_USER_ID,
              full_name: 'Siti Rahmawati',
              email: 'siti@email.id',
              role: 'user',
              disclaimer_accepted_at: disclaimerAcceptedAt,
              created_at: '2026-12-04T10:00:00.000Z',
            },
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

function createMockChatSupabaseClient(options?: {
  readonly existingSessionFound?: boolean;
  readonly feedbackUpdatedRowFound?: boolean;
}): SupabaseClient {
  let messageInsertCall = 0;

  return {
    from: vi.fn((tableName: string) => {
      if (tableName === 'chat_sessions') {
        return {
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: {
                  id: MOCK_SESSION_ID,
                  title: 'Tips meredakan demam ringan',
                  created_at: '2026-12-05T09:00:00.000Z',
                  updated_at: '2026-12-05T09:00:00.000Z',
                },
                error: null,
              }),
            })),
          })),
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                maybeSingle: vi.fn().mockResolvedValue({
                  data:
                    options?.existingSessionFound === false
                      ? null
                      : {
                          id: MOCK_SESSION_ID,
                          title: 'Tips meredakan demam ringan',
                          created_at: '2026-12-05T09:00:00.000Z',
                          updated_at: '2026-12-05T09:00:00.000Z',
                        },
                  error: null,
                }),
              })),
            })),
          })),
          update: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn().mockResolvedValue({ error: null }),
            })),
          })),
        };
      }

      // chat_messages
      return {
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              order: vi.fn(() => ({
                limit: vi.fn().mockResolvedValue({
                  data: [],
                  error: null,
                }),
              })),
            })),
          })),
        })),
        insert: vi.fn((insertPayload: Record<string, unknown>) => {
          messageInsertCall += 1;
          const isUserRole = messageInsertCall === 1;
          return {
            select: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: {
                  id: isUserRole ? MOCK_USER_MSG_ID : MOCK_ASSISTANT_MSG_ID,
                  session_id: MOCK_SESSION_ID,
                  role: isUserRole ? 'user' : 'assistant',
                  content: String(insertPayload.content ?? ''),
                  is_emergency: Boolean(insertPayload.is_emergency),
                  sources: Array.isArray(insertPayload.sources) ? insertPayload.sources : [],
                  feedback: null,
                  created_at: isUserRole
                    ? '2026-12-05T09:00:01.000Z'
                    : '2026-12-05T09:00:02.000Z',
                },
                error: null,
              }),
            })),
          };
        }),
        update: vi.fn((updatePayload: Record<string, unknown>) => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                select: vi.fn(() => ({
                  maybeSingle: vi.fn().mockResolvedValue({
                    data:
                      options?.feedbackUpdatedRowFound === false
                        ? null
                        : {
                            id: MOCK_ASSISTANT_MSG_ID,
                            session_id: MOCK_SESSION_ID,
                            role: 'assistant',
                            content: 'Minum air putih yang cukup dan istirahat.',
                            is_emergency: false,
                            sources: [],
                            feedback: updatePayload.feedback ?? null,
                            created_at: '2026-12-05T09:00:02.000Z',
                          },
                    error: null,
                  }),
                })),
              })),
            })),
          })),
        })),
      };
    }),
  } as unknown as SupabaseClient;
}

describe('Chat routes (/api/chat/*)', () => {
  beforeEach(() => {
    resetCachedEnvForTests();
    process.env.NODE_ENV = 'test';
    process.env.COOKIE_SAME_SITE = 'lax';
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'anon-test-key';
    process.env.GEMINI_API_KEY = 'gemini-test-key';
  });

  it('mengizinkan POST /api/chat/messages langsung tanpa perlu persetujuan disclaimer terlebih dahulu', async () => {
    const generateReplyMock = vi
      .fn()
      .mockResolvedValue('Istirahat cukup dan perbanyak minum air putih.');
    const llmClient: LlmClient = { generateReply: generateReplyMock };
    const chatDependencies: ChatServiceDependencies = {
      createUserClient: () => createMockChatSupabaseClient(),
      llmClient,
    };

    const app = createApp({
      corsOrigin: 'http://localhost:5173',
      authDependencies: createMockAuthDeps(null),
      chatDependencies,
    });

    const response = await request(app)
      .post('/api/chat/messages')
      .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`])
      .send({ message: 'Saya demam ringan sejak semalam' });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(generateReplyMock).toHaveBeenCalledTimes(1);
  });

  it('membuat sesi baru dan mengembalikan 201 JSON pada POST /api/chat/messages', async () => {
    const generateReplyMock = vi
      .fn()
      .mockResolvedValue('Istirahat cukup dan perbanyak minum air putih.');
    const llmClient: LlmClient = { generateReply: generateReplyMock };
    const chatDependencies: ChatServiceDependencies = {
      createUserClient: () => createMockChatSupabaseClient(),
      llmClient,
    };

    const app = createApp({
      corsOrigin: 'http://localhost:5173',
      authDependencies: createMockAuthDeps('2026-12-04T10:00:00.000Z'),
      chatDependencies,
    });

    const response = await request(app)
      .post('/api/chat/messages')
      .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`])
      .send({ message: 'Tips meredakan demam ringan' });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.session.id).toBe(MOCK_SESSION_ID);
    expect(response.body.data.user_message.sender).toBe('user');
    expect(response.body.data.assistant_message.sender).toBe('assistant');
    expect(response.body.data.assistant_message.is_emergency).toBe(false);
    expect(response.body.data.assistant_message.sources.length).toBeGreaterThan(0);
    expect(generateReplyMock).toHaveBeenCalledTimes(1);
  });

  it('mendukung SSE streaming saat header Accept menyertakan text/event-stream', async () => {
    const llmClient: LlmClient = {
      generateReply: vi.fn(async ({ onChunk }) => {
        onChunk?.('Perbanyak minum ');
        onChunk?.('air putih hangat.');
        return 'Perbanyak minum air putih hangat.';
      }),
    };
    const chatDependencies: ChatServiceDependencies = {
      createUserClient: () => createMockChatSupabaseClient(),
      llmClient,
    };

    const app = createApp({
      corsOrigin: 'http://localhost:5173',
      authDependencies: createMockAuthDeps('2026-12-04T10:00:00.000Z'),
      chatDependencies,
    });

    const response = await request(app)
      .post('/api/chat/messages')
      .set('Accept', 'text/event-stream')
      .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`])
      .send({ message: 'Saya demam ringan sejak pagi' });

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/event-stream');
    expect(response.text).toContain('event: session');
    expect(response.text).toContain('event: chunk');
    expect(response.text).toContain('Perbanyak minum ');
    expect(response.text).toContain('air putih hangat.');
    expect(response.text).toContain('event: done');
  });

  it('langsung memicu respons darurat deterministik tanpa memanggil LLM untuk gejala red-flag', async () => {
    const generateReplyMock = vi.fn();
    const llmClient: LlmClient = { generateReply: generateReplyMock };
    const chatDependencies: ChatServiceDependencies = {
      createUserClient: () => createMockChatSupabaseClient(),
      llmClient,
    };

    const app = createApp({
      corsOrigin: 'http://localhost:5173',
      authDependencies: createMockAuthDeps('2026-12-04T10:00:00.000Z'),
      chatDependencies,
    });

    const response = await request(app)
      .post('/api/chat/messages')
      .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`])
      .send({ message: 'Saya mengalami nyeri dada hebat dan sesak napas berat' });

    expect(response.status).toBe(201);
    expect(response.body.data.assistant_message.is_emergency).toBe(true);
    expect(response.body.data.assistant_message.sources).toEqual([]);
    expect(response.body.data.assistant_message.content).toContain('118 / 119');
    expect(generateReplyMock).not.toHaveBeenCalled();
  });

  it('mengembalikan riwayat pesan pada GET /api/chat/messages/:sessionId', async () => {
    const sessionClient = {
      from: vi.fn((tableName: string) => {
        if (tableName === 'chat_sessions') {
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                eq: vi.fn(() => ({
                  maybeSingle: vi.fn().mockResolvedValue({
                    data: {
                      id: MOCK_SESSION_ID,
                      title: 'Demam ringan',
                      created_at: '2026-12-05T09:00:00.000Z',
                      updated_at: '2026-12-05T09:00:02.000Z',
                    },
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
                  data: [
                    {
                      id: MOCK_USER_MSG_ID,
                      session_id: MOCK_SESSION_ID,
                      role: 'user',
                      content: 'Halo dok',
                      is_emergency: false,
                      sources: [],
                      feedback: null,
                      created_at: '2026-12-05T09:00:01.000Z',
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
      authDependencies: createMockAuthDeps('2026-12-04T10:00:00.000Z'),
      sessionDependencies,
    });

    const response = await request(app)
      .get(`/api/chat/messages/${MOCK_SESSION_ID}`)
      .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`]);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.session.id).toBe(MOCK_SESSION_ID);
    expect(response.body.data.messages).toHaveLength(1);
  });

  it('memperbarui feedback pesan asisten melalui PATCH /api/chat/messages/:messageId/feedback', async () => {
    const llmClient: LlmClient = { generateReply: vi.fn() };
    const chatDependencies: ChatServiceDependencies = {
      createUserClient: () => createMockChatSupabaseClient(),
      llmClient,
    };

    const app = createApp({
      corsOrigin: 'http://localhost:5173',
      authDependencies: createMockAuthDeps('2026-12-04T10:00:00.000Z'),
      chatDependencies,
    });

    const response = await request(app)
      .patch(`/api/chat/messages/${MOCK_ASSISTANT_MSG_ID}/feedback`)
      .set('Cookie', [`${ACCESS_TOKEN_COOKIE_NAME}=valid-token`])
      .send({ feedback: 'up' });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.message.feedback).toBe('up');
  });
});
