import { z } from 'zod';
import type { SendChatMessageInput, SubmitFeedbackInput } from '../schemas/chat.schema';
import {
  chatMessageSchema,
  chatSessionSummarySchema,
  type ChatMessage,
  type ChatSessionSummary,
  type MessageId,
} from '../types/chat.types';
import { apiClient, normalizeApiError, parseApiResponse } from './apiClient';

const sendMessageResponseSchema = z.object({
  session: chatSessionSummarySchema,
  user_message: chatMessageSchema,
  assistant_message: chatMessageSchema,
});

export interface SendMessageResult {
  readonly session: ChatSessionSummary;
  readonly user_message: ChatMessage;
  readonly assistant_message: ChatMessage;
}

const feedbackResponseSchema = z.object({
  message: chatMessageSchema,
});

export async function sendChatMessage(
  chatInput: SendChatMessageInput,
): Promise<SendMessageResult> {
  try {
    const httpResponse = await apiClient.post<unknown>('/chat/messages', chatInput);
    return parseApiResponse(httpResponse.data, sendMessageResponseSchema);
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}

export async function submitMessageFeedback(params: {
  readonly messageId: MessageId;
  readonly feedbackInput: SubmitFeedbackInput;
}): Promise<ChatMessage> {
  try {
    const httpResponse = await apiClient.patch<unknown>(
      `/chat/messages/${params.messageId}/feedback`,
      params.feedbackInput,
    );
    const parsedData = parseApiResponse(httpResponse.data, feedbackResponseSchema);
    return parsedData.message;
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}
