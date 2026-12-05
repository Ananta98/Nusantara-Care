import { describe, expect, it } from 'vitest';
import { messageIdSchema, sessionIdSchema } from '../../types/chat.types';
import { sendChatMessageSchema, submitFeedbackSchema } from '../../schemas/chat.schema';

describe('chat.schema', () => {
  it('menerima pesan valid dan menolak pesan kosong atau melebihi 1000 karakter', () => {
    const validMessage = sendChatMessageSchema.safeParse({
      message: '  Saya mengalami sakit kepala ringan sejak pagi.  ',
    });
    expect(validMessage.success).toBe(true);

    const emptyMessage = sendChatMessageSchema.safeParse({ message: '   ' });
    expect(emptyMessage.success).toBe(false);

    const tooLongMessage = sendChatMessageSchema.safeParse({
      message: 'a'.repeat(1001),
    });
    expect(tooLongMessage.success).toBe(false);
  });

  it('memvalidasi UUID branded untuk sessionId dan messageId', () => {
    const validUuid = '550e8400-e29b-41d4-a716-446655440000';
    expect(sessionIdSchema.safeParse(validUuid).success).toBe(true);
    expect(messageIdSchema.safeParse(validUuid).success).toBe(true);
    expect(sessionIdSchema.safeParse('bukan-uuid').success).toBe(false);
  });

  it('menerima feedback up, down, atau null', () => {
    expect(submitFeedbackSchema.safeParse({ feedback: 'up' }).success).toBe(true);
    expect(submitFeedbackSchema.safeParse({ feedback: 'down' }).success).toBe(true);
    expect(submitFeedbackSchema.safeParse({ feedback: null }).success).toBe(true);
    expect(submitFeedbackSchema.safeParse({ feedback: 'invalid' }).success).toBe(false);
  });
});
