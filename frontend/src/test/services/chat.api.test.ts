import { afterEach, describe, expect, it, vi } from 'vitest';
import { sendChatMessage } from '../../services/chat.api';

const MOCK_SESSION = {
  id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
  title: 'Demam ringan',
  last_message_preview: 'Perbanyak minum air putih hangat.',
  message_count: 2,
  created_at: '2026-12-05T09:00:00.000Z',
  updated_at: '2026-12-05T09:00:02.000Z',
};

const MOCK_USER_MESSAGE = {
  id: '11111111-1111-4111-8111-111111111111',
  session_id: MOCK_SESSION.id,
  sender: 'user',
  content: 'Saya demam ringan',
  is_emergency: false,
  sources: [],
  feedback: null,
  created_at: '2026-12-05T09:00:01.000Z',
};

const MOCK_ASSISTANT_MESSAGE = {
  id: '22222222-2222-4222-8222-222222222222',
  session_id: MOCK_SESSION.id,
  sender: 'assistant',
  content: 'Perbanyak minum air putih hangat.',
  is_emergency: false,
  sources: [{ title: 'Panduan Demam Dewasa', source: 'Kemenkes RI' }],
  feedback: null,
  created_at: '2026-12-05T09:00:02.000Z',
};

describe('sendChatMessage (SSE streaming & JSON fallback)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('memproses event SSE session, chunk, dan done secara berurutan', async () => {
    const encoder = new TextEncoder();
    const sseBody = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            `event: session\ndata: ${JSON.stringify({ session: MOCK_SESSION, user_message: MOCK_USER_MESSAGE })}\n\n`,
          ),
        );
        controller.enqueue(
          encoder.encode(`event: chunk\ndata: ${JSON.stringify({ delta: 'Perbanyak minum ' })}\n\n`),
        );
        controller.enqueue(
          encoder.encode(
            `event: chunk\ndata: ${JSON.stringify({ delta: 'air putih hangat.' })}\n\n`,
          ),
        );
        controller.enqueue(
          encoder.encode(
            `event: done\ndata: ${JSON.stringify({ session: MOCK_SESSION, user_message: MOCK_USER_MESSAGE, assistant_message: MOCK_ASSISTANT_MESSAGE })}\n\n`,
          ),
        );
        controller.close();
      },
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(sseBody, {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
      }),
    );

    const receivedChunks: string[] = [];
    const onSessionReady = vi.fn();

    const result = await sendChatMessage(
      { message: 'Saya demam ringan' },
      {
        onSessionReady,
        onChunk: (deltaText) => {
          receivedChunks.push(deltaText);
        },
      },
    );

    expect(onSessionReady).toHaveBeenCalledTimes(1);
    expect(receivedChunks).toEqual(['Perbanyak minum ', 'air putih hangat.']);
    expect(result.assistant_message.content).toBe('Perbanyak minum air putih hangat.');
    expect(result.session.id).toBe(MOCK_SESSION.id);
  });

  it('tetap mendukung respons JSON standar 201 tanpa SSE', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          message: 'Pesan berhasil dikirim',
          data: {
            session: MOCK_SESSION,
            user_message: MOCK_USER_MESSAGE,
            assistant_message: MOCK_ASSISTANT_MESSAGE,
          },
        }),
        {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    );

    const result = await sendChatMessage({ message: 'Saya demam ringan' });
    expect(result.session.id).toBe(MOCK_SESSION.id);
    expect(result.assistant_message.id).toBe(MOCK_ASSISTANT_MESSAGE.id);
  });
});
