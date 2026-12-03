import { z } from 'zod';
import { messageFeedbackSchema, sessionIdSchema } from '../types/chat.types';

export const sendChatMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Pesan tidak boleh kosong')
    .max(1000, 'Pesan maksimal 1000 karakter'),
  session_id: sessionIdSchema.optional(),
});
export type SendChatMessageInput = z.infer<typeof sendChatMessageSchema>;

export const submitFeedbackSchema = z.object({
  feedback: messageFeedbackSchema,
});
export type SubmitFeedbackInput = z.infer<typeof submitFeedbackSchema>;
