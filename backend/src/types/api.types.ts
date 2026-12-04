import { z } from 'zod';

export const userIdSchema = z.string().uuid('ID pengguna tidak valid').brand<'UserId'>();
export type UserId = z.infer<typeof userIdSchema>;

export const sessionIdSchema = z.string().uuid('ID sesi tidak valid').brand<'SessionId'>();
export type SessionId = z.infer<typeof sessionIdSchema>;

export const messageIdSchema = z.string().uuid('ID pesan tidak valid').brand<'MessageId'>();
export type MessageId = z.infer<typeof messageIdSchema>;

export const userRoleSchema = z.enum(['user', 'admin']);
export type UserRole = z.infer<typeof userRoleSchema>;

export const messageSenderSchema = z.enum(['user', 'assistant']);
export type MessageSender = z.infer<typeof messageSenderSchema>;

export const messageFeedbackSchema = z.enum(['up', 'down']).nullable();
export type MessageFeedback = z.infer<typeof messageFeedbackSchema>;

export interface UserProfileDto {
  readonly id: UserId;
  readonly full_name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly disclaimer_accepted_at: string | null;
  readonly created_at: string;
}

export interface SourceCitationDto {
  readonly title: string;
  readonly source: string;
  readonly url?: string;
}

export interface ChatMessageDto {
  readonly id: MessageId;
  readonly session_id: SessionId;
  readonly sender: MessageSender;
  readonly content: string;
  readonly is_emergency: boolean;
  readonly sources: readonly SourceCitationDto[];
  readonly feedback: MessageFeedback;
  readonly created_at: string;
}

export interface ChatSessionSummaryDto {
  readonly id: SessionId;
  readonly title: string;
  readonly last_message_preview: string | null;
  readonly message_count: number;
  readonly created_at: string;
  readonly updated_at: string;
}

export interface PopularFaqTopicDto {
  readonly id: string;
  readonly title: string;
  readonly prompt: string;
}

export interface DashboardSummaryDto {
  readonly total_sessions: number;
  readonly recent_sessions: readonly ChatSessionSummaryDto[];
  readonly popular_topics: readonly PopularFaqTopicDto[];
}

export interface SessionMessagesDto {
  readonly session: ChatSessionSummaryDto;
  readonly messages: readonly ChatMessageDto[];
}

export interface ApiFieldError {
  readonly field: string;
  readonly message: string;
}

export interface ApiSuccessResponse<TData> {
  readonly success: true;
  readonly message: string;
  readonly data: TData;
}

export interface ApiErrorResponse {
  readonly success: false;
  readonly message: string;
  readonly errors?: readonly ApiFieldError[];
}

export function buildSuccessResponse<TData>(
  message: string,
  responseData: TData,
): ApiSuccessResponse<TData> {
  return {
    success: true,
    message,
    data: responseData,
  };
}
