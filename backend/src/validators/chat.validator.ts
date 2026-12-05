import { z } from 'zod';
import {
  messageFeedbackSchema,
  messageIdSchema,
  sessionIdSchema,
} from '../types/api.types.js';

export const sendChatMessageBodySchema = z.object({
  session_id: sessionIdSchema.optional(),
  message: z
    .string()
    .trim()
    .min(1, 'Pesan tidak boleh kosong')
    .max(1000, 'Pesan maksimal 1000 karakter'),
});

export type SendChatMessageBody = z.infer<typeof sendChatMessageBodySchema>;

export const messageIdParamSchema = z.object({
  messageId: messageIdSchema,
});

export type MessageIdParam = z.infer<typeof messageIdParamSchema>;

export const updateFeedbackBodySchema = z.object({
  feedback: messageFeedbackSchema,
});

export type UpdateFeedbackBody = z.infer<typeof updateFeedbackBodySchema>;
