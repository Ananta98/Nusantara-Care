import { z } from 'zod';

export const sessionIdSchema = z.string().uuid('ID sesi tidak valid').brand<'SessionId'>();
export type SessionId = z.infer<typeof sessionIdSchema>;

export const messageIdSchema = z.string().uuid('ID pesan tidak valid').brand<'MessageId'>();
export type MessageId = z.infer<typeof messageIdSchema>;

export const messageSenderSchema = z.enum(['user', 'assistant']);
export type MessageSender = z.infer<typeof messageSenderSchema>;

export const messageFeedbackSchema = z.enum(['up', 'down']).nullable();
export type MessageFeedback = z.infer<typeof messageFeedbackSchema>;

export const sourceCitationSchema = z.object({
  title: z.string(),
  source: z.string(),
  url: z.string().optional(),
});
export type SourceCitation = z.infer<typeof sourceCitationSchema>;

export const chatMessageSchema = z.object({
  id: messageIdSchema,
  session_id: sessionIdSchema,
  sender: messageSenderSchema,
  content: z.string(),
  is_emergency: z.boolean(),
  sources: z.array(sourceCitationSchema),
  feedback: messageFeedbackSchema,
  created_at: z.string(),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const chatSessionSummarySchema = z.object({
  id: sessionIdSchema,
  title: z.string(),
  last_message_preview: z.string().nullable(),
  message_count: z.number().int().nonnegative(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type ChatSessionSummary = z.infer<typeof chatSessionSummarySchema>;

export const popularFaqTopicSchema = z.object({
  id: z.string(),
  title: z.string(),
  prompt: z.string(),
});
export type PopularFaqTopic = z.infer<typeof popularFaqTopicSchema>;

export const dashboardSummarySchema = z.object({
  total_sessions: z.number().int().nonnegative(),
  recent_sessions: z.array(chatSessionSummarySchema),
  popular_topics: z.array(popularFaqTopicSchema),
});
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;
