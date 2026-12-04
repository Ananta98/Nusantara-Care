import { z } from 'zod';
import { sessionIdSchema } from '../types/api.types.js';

export const sessionIdParamSchema = z.object({
  sessionId: sessionIdSchema,
});

export type SessionIdParam = z.infer<typeof sessionIdParamSchema>;

export const listSessionsQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(100, 'Kata kunci pencarian maksimal 100 karakter')
    .optional(),
});

export type ListSessionsQuery = z.infer<typeof listSessionsQuerySchema>;
