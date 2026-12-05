import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiClientError } from '../services/apiClient';
import { sendChatMessage, submitMessageFeedback } from '../services/chat.api';
import { fetchSessionMessages } from '../services/session.api';
import {
  messageIdSchema,
  sessionIdSchema,
  type ChatMessage,
  type ChatSessionSummary,
  type MessageFeedback,
  type MessageId,
  type SessionId,
} from '../types/chat.types';
import { useAuth } from './useAuth';
import { useToast } from './useToast';

const FALLBACK_TEMP_UUID = '00000000-0000-4000-8000-000000000000';

function createTemporaryMessageId(): MessageId {
  const rawUuid =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : FALLBACK_TEMP_UUID;
  return messageIdSchema.parse(rawUuid);
}

function createTemporarySessionId(): SessionId {
  return sessionIdSchema.parse(FALLBACK_TEMP_UUID);
}

export type ChatLoadState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'error'; readonly message: string };

export interface UseChatMessagesParams {
  readonly rawSessionId: string | undefined;
  readonly initialPrompt?: string;
  readonly onSessionUpdated?: (updatedSession: ChatSessionSummary) => void;
}

export interface UseChatMessagesResult {
  readonly loadState: ChatLoadState;
  readonly currentSession: ChatSessionSummary | null;
  readonly messages: readonly ChatMessage[];
  readonly draftMessage: string;
  readonly setDraftMessage: (nextValue: string) => void;
  readonly isSubmitting: boolean;
  readonly streamingMessageId: MessageId | null;
  readonly isHistoryReloaded: boolean;
  readonly isEmergencyLocked: boolean;
  readonly unlockEmergencyInput: () => void;
  readonly updatingFeedbackMessageId: MessageId | null;
  readonly sendMessage: (validatedMessage: string) => Promise<void>;
  readonly updateFeedback: (messageId: MessageId, nextFeedback: MessageFeedback) => Promise<void>;
  readonly reloadCurrentSession: () => Promise<void>;
  readonly resetForNewChat: () => void;
}

export function useChatMessages({
  rawSessionId,
  initialPrompt,
  onSessionUpdated,
}: UseChatMessagesParams): UseChatMessagesResult {
  const navigate = useNavigate();
  const { clearAuthenticatedUser, refreshSession } = useAuth();
  const { showErrorToast } = useToast();

  const [loadState, setLoadState] = useState<ChatLoadState>({ kind: 'idle' });
  const [currentSession, setCurrentSession] = useState<ChatSessionSummary | null>(null);
  const [messages, setMessages] = useState<readonly ChatMessage[]>([]);
  const [draftMessage, setDraftMessage] = useState<string>(initialPrompt ?? '');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [streamingMessageId, setStreamingMessageId] = useState<MessageId | null>(null);
  const [isHistoryReloaded, setIsHistoryReloaded] = useState<boolean>(false);
  const [isEmergencyLocked, setIsEmergencyLocked] = useState<boolean>(false);
  const [updatingFeedbackMessageId, setUpdatingFeedbackMessageId] = useState<MessageId | null>(null);

  const lastCreatedSessionIdRef = useRef<SessionId | null>(null);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim().length > 0 && rawSessionId === undefined) {
      setDraftMessage(initialPrompt);
    }
  }, [initialPrompt, rawSessionId]);

  const loadSessionById = useCallback(
    async (sessionIdParam: string | undefined): Promise<void> => {
      if (sessionIdParam === undefined) {
        lastCreatedSessionIdRef.current = null;
        setCurrentSession(null);
        setMessages([]);
        setIsHistoryReloaded(false);
        setIsEmergencyLocked(false);
        setLoadState({ kind: 'idle' });
        return;
      }

      const parsedSessionId = sessionIdSchema.safeParse(sessionIdParam);
      if (!parsedSessionId.success) {
        showErrorToast('Sesi konsultasi tidak ditemukan');
        void navigate('/chat', { replace: true });
        return;
      }

      const validatedSessionId = parsedSessionId.data;

      if (lastCreatedSessionIdRef.current === validatedSessionId) {
        lastCreatedSessionIdRef.current = null;
        return;
      }

      setLoadState({ kind: 'loading' });
      setIsHistoryReloaded(false);

      try {
        const sessionResult = await fetchSessionMessages(validatedSessionId);
        setCurrentSession(sessionResult.session);
        setMessages(sessionResult.messages);
        setIsHistoryReloaded(true);

        const lastMessage = sessionResult.messages[sessionResult.messages.length - 1];
        setIsEmergencyLocked(
          lastMessage !== undefined &&
            lastMessage.sender === 'assistant' &&
            lastMessage.is_emergency,
        );
        setLoadState({ kind: 'idle' });
      } catch (caughtError: unknown) {
        if (caughtError instanceof ApiClientError) {
          if (caughtError.statusCode === 401) {
            clearAuthenticatedUser();
            showErrorToast('Sesi Anda telah berakhir. Silakan masuk kembali.');
            void navigate('/login', { replace: true });
            return;
          }

          if (caughtError.statusCode === 404) {
            showErrorToast('Sesi konsultasi tidak ditemukan');
            void navigate('/chat', { replace: true });
            return;
          }

          setLoadState({ kind: 'error', message: caughtError.message });
          showErrorToast(caughtError.message);
          return;
        }

        const fallbackMessage = 'Gagal memuat riwayat percakapan. Silakan coba lagi.';
        setLoadState({ kind: 'error', message: fallbackMessage });
        showErrorToast(fallbackMessage);
      }
    },
    [clearAuthenticatedUser, navigate, showErrorToast],
  );

  useEffect(() => {
    void loadSessionById(rawSessionId);
  }, [loadSessionById, rawSessionId]);

  const reloadCurrentSession = useCallback(async (): Promise<void> => {
    await loadSessionById(rawSessionId);
  }, [loadSessionById, rawSessionId]);

  const sendMessage = useCallback(
    async (validatedMessage: string): Promise<void> => {
      const optimisticMessageId = createTemporaryMessageId();
      const temporaryAssistantMessageId = createTemporaryMessageId();
      const activeSessionId = currentSession?.id ?? createTemporarySessionId();
      const optimisticUserMessage: ChatMessage = {
        id: optimisticMessageId,
        session_id: activeSessionId,
        sender: 'user',
        content: validatedMessage,
        is_emergency: false,
        sources: [],
        feedback: null,
        created_at: new Date().toISOString(),
      };

      let hasReceivedStreamChunk = false;

      setIsSubmitting(true);
      setStreamingMessageId(null);
      setDraftMessage('');
      setMessages((previousMessages) => [...previousMessages, optimisticUserMessage]);

      try {
        const sendResult = await sendChatMessage(
          {
            message: validatedMessage,
            session_id: currentSession?.id,
          },
          {
            onSessionReady: (readyPayload) => {
              setCurrentSession(readyPayload.session);
              setMessages((previousMessages) =>
                previousMessages.map((messageItem) =>
                  messageItem.id === optimisticMessageId ? readyPayload.user_message : messageItem,
                ),
              );
              onSessionUpdated?.(readyPayload.session);
              if (currentSession === null) {
                lastCreatedSessionIdRef.current = readyPayload.session.id;
                void navigate(`/chat/${readyPayload.session.id}`, { replace: true });
              }
            },
            onChunk: (deltaText) => {
              if (!hasReceivedStreamChunk) {
                hasReceivedStreamChunk = true;
                setStreamingMessageId(temporaryAssistantMessageId);
                const streamingAssistantMessage: ChatMessage = {
                  id: temporaryAssistantMessageId,
                  session_id: activeSessionId,
                  sender: 'assistant',
                  content: deltaText,
                  is_emergency: false,
                  sources: [],
                  feedback: null,
                  created_at: new Date().toISOString(),
                };
                setMessages((previousMessages) => [
                  ...previousMessages,
                  streamingAssistantMessage,
                ]);
                return;
              }

              setMessages((previousMessages) =>
                previousMessages.map((messageItem) =>
                  messageItem.id === temporaryAssistantMessageId
                    ? { ...messageItem, content: `${messageItem.content}${deltaText}` }
                    : messageItem,
                ),
              );
            },
          },
        );

        setCurrentSession(sendResult.session);
        setMessages((previousMessages) => {
          const withoutTemporaryMessages = previousMessages.filter(
            (messageItem) =>
              messageItem.id !== optimisticMessageId &&
              messageItem.id !== temporaryAssistantMessageId &&
              messageItem.id !== sendResult.user_message.id,
          );
          return [
            ...withoutTemporaryMessages,
            sendResult.user_message,
            sendResult.assistant_message,
          ];
        });

        if (sendResult.assistant_message.is_emergency) {
          setIsEmergencyLocked(true);
        }

        onSessionUpdated?.(sendResult.session);

        if (currentSession === null) {
          lastCreatedSessionIdRef.current = sendResult.session.id;
          void navigate(`/chat/${sendResult.session.id}`, { replace: true });
        }
      } catch (caughtError: unknown) {
        setMessages((previousMessages) =>
          previousMessages.filter(
            (messageItem) =>
              messageItem.id !== optimisticMessageId &&
              messageItem.id !== temporaryAssistantMessageId,
          ),
        );
        setDraftMessage(validatedMessage);

        if (caughtError instanceof ApiClientError) {
          if (caughtError.statusCode === 401) {
            clearAuthenticatedUser();
            showErrorToast('Sesi Anda telah berakhir. Silakan masuk kembali.');
            void navigate('/login', { replace: true });
            return;
          }

          if (caughtError.statusCode === 403) {
            showErrorToast(caughtError.message);
            void refreshSession();
            return;
          }

          if (caughtError.statusCode === 404 && currentSession !== null) {
            showErrorToast('Sesi konsultasi tidak ditemukan');
            void navigate('/chat', { replace: true });
            return;
          }

          showErrorToast(caughtError.message);
          return;
        }

        showErrorToast('Gagal mengirim pesan. Silakan coba lagi.');
      } finally {
        setStreamingMessageId(null);
        setIsSubmitting(false);
      }
    },
    [
      clearAuthenticatedUser,
      currentSession,
      navigate,
      onSessionUpdated,
      refreshSession,
      showErrorToast,
    ],
  );

  const updateFeedback = useCallback(
    async (messageId: MessageId, nextFeedback: MessageFeedback): Promise<void> => {
      setUpdatingFeedbackMessageId(messageId);
      try {
        const updatedMessage = await submitMessageFeedback({
          messageId,
          feedbackInput: { feedback: nextFeedback },
        });
        setMessages((previousMessages) =>
          previousMessages.map((messageItem) =>
            messageItem.id === updatedMessage.id ? updatedMessage : messageItem,
          ),
        );
      } catch (caughtError: unknown) {
        if (caughtError instanceof ApiClientError && caughtError.statusCode === 401) {
          clearAuthenticatedUser();
          showErrorToast('Sesi Anda telah berakhir. Silakan masuk kembali.');
          void navigate('/login', { replace: true });
          return;
        }

        const errorMessage =
          caughtError instanceof ApiClientError
            ? caughtError.message
            : 'Gagal menyimpan masukan Anda. Silakan coba lagi.';
        showErrorToast(errorMessage);
      } finally {
        setUpdatingFeedbackMessageId(null);
      }
    },
    [clearAuthenticatedUser, navigate, showErrorToast],
  );

  const unlockEmergencyInput = useCallback((): void => {
    setIsEmergencyLocked(false);
  }, []);

  const resetForNewChat = useCallback((): void => {
    lastCreatedSessionIdRef.current = null;
    setCurrentSession(null);
    setMessages([]);
    setDraftMessage('');
    setIsHistoryReloaded(false);
    setIsEmergencyLocked(false);
    setStreamingMessageId(null);
    setLoadState({ kind: 'idle' });
  }, []);

  return {
    loadState,
    currentSession,
    messages,
    draftMessage,
    setDraftMessage,
    isSubmitting,
    streamingMessageId,
    isHistoryReloaded,
    isEmergencyLocked,
    unlockEmergencyInput,
    updatingFeedbackMessageId,
    sendMessage,
    updateFeedback,
    reloadCurrentSession,
    resetForNewChat,
  };
}
