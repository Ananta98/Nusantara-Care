import { z } from 'zod';
import type { SendChatMessageInput, SubmitFeedbackInput } from '../schemas/chat.schema';
import { apiErrorPayloadSchema } from '../types/auth.types';
import {
  chatMessageSchema,
  chatSessionSummarySchema,
  type ChatMessage,
  type ChatSessionSummary,
  type MessageId,
} from '../types/chat.types';
import {
  API_REQUEST_TIMEOUT_MS,
  apiClient,
  ApiClientError,
  normalizeApiError,
  parseApiResponse,
  resolveApiBaseUrl,
} from './apiClient';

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

const sessionReadyEventSchema = z.object({
  session: chatSessionSummarySchema,
  user_message: chatMessageSchema,
});

export interface ChatSessionReadyPayload {
  readonly session: ChatSessionSummary;
  readonly user_message: ChatMessage;
}

const chunkEventSchema = z.object({
  delta: z.string(),
});

const streamErrorEventSchema = z.object({
  message: z.string(),
});

export interface SendChatMessageStreamOptions {
  readonly onSessionReady?: (payload: ChatSessionReadyPayload) => void;
  readonly onChunk?: (deltaText: string) => void;
}

const feedbackResponseSchema = z.object({
  message: chatMessageSchema,
});

interface ParsedSseFrame {
  readonly eventName: string;
  readonly dataPayload: string;
}

function parseSseFrame(rawFrame: string): ParsedSseFrame | null {
  const trimmedFrame = rawFrame.trim();
  if (trimmedFrame.length === 0) {
    return null;
  }

  let eventName = 'message';
  const dataLines: string[] = [];

  for (const rawLine of trimmedFrame.split(/\r?\n/)) {
    if (rawLine.startsWith('event:')) {
      eventName = rawLine.slice('event:'.length).trim();
    } else if (rawLine.startsWith('data:')) {
      dataLines.push(rawLine.slice('data:'.length).trimStart());
    }
  }

  if (dataLines.length === 0) {
    return null;
  }

  return {
    eventName,
    dataPayload: dataLines.join('\n'),
  };
}

async function consumeSseChatStream(
  responseBody: ReadableStream<Uint8Array>,
  streamOptions?: SendChatMessageStreamOptions,
): Promise<SendMessageResult> {
  const streamReader = responseBody.getReader();
  const textDecoder = new TextDecoder('utf-8');
  let bufferedText = '';
  let finalResult: SendMessageResult | null = null;

  const processCompleteFrames = (): void => {
    const normalizedBuffer = bufferedText.replace(/\r\n/g, '\n');
    const rawFrames = normalizedBuffer.split('\n\n');
    bufferedText = rawFrames.pop() ?? '';

    for (const rawFrame of rawFrames) {
      const parsedFrame = parseSseFrame(rawFrame);
      if (parsedFrame === null) {
        continue;
      }

      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(parsedFrame.dataPayload);
      } catch {
        continue;
      }

      if (parsedFrame.eventName === 'session') {
        const parsedSessionEvent = sessionReadyEventSchema.safeParse(parsedJson);
        if (parsedSessionEvent.success) {
          streamOptions?.onSessionReady?.(parsedSessionEvent.data);
        }
        continue;
      }

      if (parsedFrame.eventName === 'chunk') {
        const parsedChunkEvent = chunkEventSchema.safeParse(parsedJson);
        if (parsedChunkEvent.success && parsedChunkEvent.data.delta.length > 0) {
          streamOptions?.onChunk?.(parsedChunkEvent.data.delta);
        }
        continue;
      }

      if (parsedFrame.eventName === 'done') {
        const parsedDoneEvent = sendMessageResponseSchema.safeParse(parsedJson);
        if (!parsedDoneEvent.success) {
          throw new ApiClientError({
            message: 'Format respons streaming server tidak sesuai.',
            statusCode: 500,
          });
        }
        finalResult = parsedDoneEvent.data;
        continue;
      }

      if (parsedFrame.eventName === 'error') {
        const parsedErrorEvent = streamErrorEventSchema.safeParse(parsedJson);
        throw new ApiClientError({
          message:
            parsedErrorEvent.success
              ? parsedErrorEvent.data.message
              : 'Terjadi kesalahan saat menerima jawaban AI.',
          statusCode: 500,
        });
      }
    }
  };

  try {
    while (true) {
      const readResult = await streamReader.read();
      if (readResult.done) {
        bufferedText += textDecoder.decode();
        if (bufferedText.trim().length > 0) {
          bufferedText += '\n\n';
          processCompleteFrames();
        }
        break;
      }

      bufferedText += textDecoder.decode(readResult.value, { stream: true });
      processCompleteFrames();
    }
  } finally {
    streamReader.releaseLock();
  }

  if (finalResult === null) {
    throw new ApiClientError({
      message: 'Koneksi streaming terputus sebelum jawaban selesai.',
      statusCode: 500,
    });
  }

  return finalResult;
}

export async function sendChatMessage(
  chatInput: SendChatMessageInput,
  streamOptions?: SendChatMessageStreamOptions,
): Promise<SendMessageResult> {
  const abortController = new AbortController();
  const timeoutHandle = setTimeout(() => {
    abortController.abort();
  }, API_REQUEST_TIMEOUT_MS);

  try {
    const apiBaseUrl = resolveApiBaseUrl(import.meta.env).replace(/\/+$/, '');
    const httpResponse = await fetch(`${apiBaseUrl}/chat/messages`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream, application/json',
      },
      body: JSON.stringify(chatInput),
      signal: abortController.signal,
    });

    if (!httpResponse.ok) {
      let errorPayload: unknown = null;
      try {
        errorPayload = await httpResponse.json();
      } catch {
        errorPayload = null;
      }

      const parsedError = apiErrorPayloadSchema.safeParse(errorPayload);
      if (parsedError.success) {
        throw new ApiClientError({
          message: parsedError.data.message,
          statusCode: httpResponse.status,
          fieldErrors: parsedError.data.errors,
        });
      }

      throw new ApiClientError({
        message: 'Terjadi kesalahan saat mengirim pesan. Silakan coba lagi.',
        statusCode: httpResponse.status,
      });
    }

    const contentTypeHeader = httpResponse.headers.get('content-type') ?? '';
    if (contentTypeHeader.includes('text/event-stream') && httpResponse.body !== null) {
      return await consumeSseChatStream(httpResponse.body, streamOptions);
    }

    const rawJsonPayload: unknown = await httpResponse.json();
    return parseApiResponse(rawJsonPayload, sendMessageResponseSchema);
  } catch (caughtError: unknown) {
    if (caughtError instanceof DOMException && caughtError.name === 'AbortError') {
      throw new ApiClientError({
        message: 'Permintaan melebihi batas waktu. Silakan coba lagi.',
        statusCode: 504,
      });
    }
    throw normalizeApiError(caughtError);
  } finally {
    clearTimeout(timeoutHandle);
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
