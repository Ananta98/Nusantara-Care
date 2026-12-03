import { z } from 'zod';
import {
  chatMessageSchema,
  chatSessionSummarySchema,
  type ChatMessage,
  type ChatSessionSummary,
  type SessionId,
} from '../types/chat.types';
import { apiClient, normalizeApiError, parseApiResponse } from './apiClient';

const sessionListSchema = z.object({
  sessions: z.array(chatSessionSummarySchema),
});

const sessionMessagesSchema = z.object({
  session: chatSessionSummarySchema,
  messages: z.array(chatMessageSchema),
});

export interface SessionMessagesResult {
  readonly session: ChatSessionSummary;
  readonly messages: readonly ChatMessage[];
}

export async function fetchChatSessions(searchQuery?: string): Promise<readonly ChatSessionSummary[]> {
  try {
    const trimmedQuery = searchQuery?.trim();
    const requestParams = trimmedQuery ? { q: trimmedQuery } : undefined;
    const httpResponse = await apiClient.get<unknown>('/sessions', { params: requestParams });
    const parsedData = parseApiResponse(httpResponse.data, sessionListSchema);
    return parsedData.sessions;
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}

export async function fetchSessionMessages(validatedSessionId: SessionId): Promise<SessionMessagesResult> {
  try {
    const httpResponse = await apiClient.get<unknown>(`/sessions/${validatedSessionId}/messages`);
    return parseApiResponse(httpResponse.data, sessionMessagesSchema);
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}

export async function deleteChatSession(validatedSessionId: SessionId): Promise<void> {
  try {
    await apiClient.delete<unknown>(`/sessions/${validatedSessionId}`);
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}
