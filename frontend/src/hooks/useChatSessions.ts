import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiClientError } from '../services/apiClient';
import { deleteChatSession, fetchChatSessions } from '../services/session.api';
import type { ChatSessionSummary, SessionId } from '../types/chat.types';
import { useAuth } from './useAuth';
import { useToast } from './useToast';

export type ChatSessionsState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'success'; readonly sessions: readonly ChatSessionSummary[] }
  | { readonly kind: 'error'; readonly message: string };

export interface UseChatSessionsOptions {
  readonly searchQuery?: string;
}

export interface UseChatSessionsResult {
  readonly sessionsState: ChatSessionsState;
  readonly deletingSessionId: SessionId | null;
  readonly reloadSessions: () => Promise<void>;
  readonly removeSession: (targetSessionId: SessionId) => Promise<boolean>;
}

export function useChatSessions(options?: UseChatSessionsOptions): UseChatSessionsResult {
  const searchQuery = options?.searchQuery ?? '';
  const navigate = useNavigate();
  const { clearAuthenticatedUser } = useAuth();
  const { showErrorToast, showSuccessToast } = useToast();

  const [sessionsState, setSessionsState] = useState<ChatSessionsState>({ kind: 'loading' });
  const [deletingSessionId, setDeletingSessionId] = useState<SessionId | null>(null);

  const loadSessions = useCallback(
    async (queryText: string): Promise<void> => {
      setSessionsState({ kind: 'loading' });

      try {
        const fetchedSessions = await fetchChatSessions(queryText);
        setSessionsState({ kind: 'success', sessions: fetchedSessions });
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
            : 'Gagal memuat riwayat obrolan. Silakan coba lagi.';

        setSessionsState({ kind: 'error', message: errorMessage });
        showErrorToast(errorMessage);
      }
    },
    [clearAuthenticatedUser, navigate, showErrorToast],
  );

  useEffect(() => {
    const debounceMs = searchQuery.trim().length > 0 ? 250 : 0;
    const timeoutId = window.setTimeout(() => {
      void loadSessions(searchQuery);
    }, debounceMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [loadSessions, searchQuery]);

  const reloadSessions = useCallback(async (): Promise<void> => {
    await loadSessions(searchQuery);
  }, [loadSessions, searchQuery]);

  const removeSession = useCallback(
    async (targetSessionId: SessionId): Promise<boolean> => {
      setDeletingSessionId(targetSessionId);

      try {
        await deleteChatSession(targetSessionId);
        setSessionsState((previousState) => {
          if (previousState.kind !== 'success') {
            return previousState;
          }
          return {
            kind: 'success',
            sessions: previousState.sessions.filter(
              (sessionSummary) => sessionSummary.id !== targetSessionId,
            ),
          };
        });
        showSuccessToast('Sesi obrolan berhasil dihapus.');
        return true;
      } catch (caughtError: unknown) {
        if (caughtError instanceof ApiClientError && caughtError.statusCode === 401) {
          clearAuthenticatedUser();
          showErrorToast('Sesi Anda telah berakhir. Silakan masuk kembali.');
          void navigate('/login', { replace: true });
          return false;
        }

        const errorMessage =
          caughtError instanceof ApiClientError
            ? caughtError.message
            : 'Gagal menghapus sesi obrolan. Silakan coba lagi.';
        showErrorToast(errorMessage);
        return false;
      } finally {
        setDeletingSessionId(null);
      }
    },
    [clearAuthenticatedUser, navigate, showErrorToast, showSuccessToast],
  );

  return {
    sessionsState,
    deletingSessionId,
    reloadSessions,
    removeSession,
  };
}
