import { AlertCircle, Menu, Plus, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChatInputBar } from '../../components/chat/ChatInputBar';
import { DisclaimerModal } from '../../components/chat/DisclaimerModal';
import { MedicalDisclaimerBanner } from '../../components/chat/MedicalDisclaimerBanner';
import { MessageList } from '../../components/chat/MessageList';
import { QuickTopicChips } from '../../components/chat/QuickTopicChips';
import { SessionSidebar } from '../../components/chat/SessionSidebar';
import { useAuth } from '../../hooks/useAuth';
import { useChatMessages } from '../../hooks/useChatMessages';
import { useToast } from '../../hooks/useToast';
import { ApiClientError } from '../../services/apiClient';
import { fetchChatSessions } from '../../services/session.api';
import type { ChatSessionSummary } from '../../types/chat.types';
import { hasAcceptedDisclaimerLocally } from '../../utils/disclaimerStorage';

function extractInitialPromptFromState(routeState: unknown): string | undefined {
  if (
    typeof routeState === 'object' &&
    routeState !== null &&
    'initialPrompt' in routeState &&
    typeof routeState.initialPrompt === 'string'
  ) {
    return routeState.initialPrompt;
  }
  return undefined;
}

export function ChatPage(): ReactNode {
  const { sessionId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { authState } = useAuth();
  const { showErrorToast } = useToast();

  const [sidebarSessions, setSidebarSessions] = useState<readonly ChatSessionSummary[]>([]);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [isInfoDisclaimerOpen, setIsInfoDisclaimerOpen] = useState<boolean>(false);
  const [hasAcceptedThisVisit, setHasAcceptedThisVisit] = useState<boolean>(false);

  const isDisclaimerAccepted =
    hasAcceptedThisVisit ||
    (authState.kind === 'authenticated' &&
      (authState.user.disclaimer_accepted_at !== null ||
        hasAcceptedDisclaimerLocally(authState.user.id)));

  const isDisclaimerMandatory = authState.kind === 'authenticated' && !isDisclaimerAccepted;

  const initialPrompt = extractInitialPromptFromState(location.state);

  const handleSessionUpdated = useCallback((updatedSession: ChatSessionSummary): void => {
    setSidebarSessions((previousSessions) => {
      const remainingSessions = previousSessions.filter(
        (existingSession) => existingSession.id !== updatedSession.id,
      );
      return [updatedSession, ...remainingSessions];
    });
  }, []);

  const {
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
  } = useChatMessages({
    rawSessionId: sessionId,
    initialPrompt,
    onSessionUpdated: handleSessionUpdated,
  });

  useEffect(() => {
    let isActive = true;

    async function loadSidebarSessions(): Promise<void> {
      try {
        const fetchedSessions = await fetchChatSessions();
        if (isActive) {
          setSidebarSessions(fetchedSessions);
        }
      } catch (caughtError: unknown) {
        if (!isActive) {
          return;
        }
        if (caughtError instanceof ApiClientError && caughtError.statusCode === 401) {
          return;
        }
        const errorMessage =
          caughtError instanceof ApiClientError
            ? caughtError.message
            : 'Gagal memuat daftar sesi obrolan.';
        showErrorToast(errorMessage);
      }
    }

    void loadSidebarSessions();

    return () => {
      isActive = false;
    };
  }, [showErrorToast]);

  const handleStartNewChat = (): void => {
    setDraftMessage('');
    void navigate('/chat');
  };

  const handleSelectQuickTopic = (promptText: string): void => {
    if (isDisclaimerMandatory || isSubmitting) {
      return;
    }
    void sendMessage(promptText);
  };

  const activeTitle = currentSession?.title ?? 'Obrolan Kesehatan Baru';

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <SessionSidebar
        sessions={sidebarSessions}
        activeSessionId={currentSession?.id ?? null}
        isMobileDrawerOpen={isMobileDrawerOpen}
        onCloseMobileDrawer={() => {
          setIsMobileDrawerOpen(false);
        }}
        onStartNewChat={handleStartNewChat}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Mobile Chat Header (64px) */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 bg-shell px-2 text-shell-ink lg:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsMobileDrawerOpen(true);
              }}
              aria-label="Buka daftar sesi obrolan"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-nc text-shell-ink transition-colors hover:bg-shell-elevated"
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
            <h1 className="m-0 truncate text-subhead font-bold text-shell-ink">{activeTitle}</h1>
          </div>

          <button
            type="button"
            onClick={handleStartNewChat}
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-nc bg-shell-elevated px-4 text-meta font-semibold text-gold transition-colors hover:bg-shell-border"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>Baru</span>
          </button>
        </header>

        {/* Desktop Chat Header */}
        <header className="hidden items-center justify-between gap-4 border-b border-rule bg-sheet px-6 py-4 lg:flex">
          <h1 className="m-0 truncate text-subhead font-bold text-ink">{activeTitle}</h1>

          {isHistoryReloaded && (
            <span className="inline-flex shrink-0 items-center rounded-nc bg-primary-tint px-4 py-2 text-meta font-semibold text-primary-ink">
              Riwayat dimuat ulang
            </span>
          )}
        </header>

        <MedicalDisclaimerBanner
          onOpenDisclaimer={() => {
            setIsInfoDisclaimerOpen(true);
          }}
        />

        {/* Scrollable Conversation Area */}
        <main className="flex-1 overflow-y-auto px-4 py-6 lg:px-6">
          {loadState.kind === 'loading' && (
            <div
              role="status"
              aria-label="Memuat riwayat percakapan"
              aria-busy="true"
              className="mx-auto flex w-full max-w-4xl flex-col gap-4"
            >
              <div className="ml-auto h-16 w-2/3 animate-pulse rounded-nc bg-sand" />
              <div className="h-32 w-5/6 animate-pulse rounded-nc bg-sheet" />
            </div>
          )}

          {loadState.kind === 'error' && (
            <div
              role="alert"
              className="mx-auto flex w-full max-w-4xl flex-col items-start gap-4 rounded-nc border border-error-border bg-error-bg p-6 text-error-ink"
            >
              <div className="flex items-start gap-2">
                <AlertCircle aria-hidden="true" className="h-5 w-5 shrink-0 text-error-border" />
                <div className="flex flex-col gap-2">
                  <h2 className="m-0 text-body font-semibold text-error-ink">
                    Gagal memuat percakapan
                  </h2>
                  <p className="m-0 text-meta text-error-ink">{loadState.message}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  void reloadCurrentSession();
                }}
                className="inline-flex min-h-12 items-center gap-2 rounded-nc border border-error-border bg-sheet px-4 text-body font-semibold text-error-ink transition-colors hover:bg-error-bg"
              >
                <RefreshCw aria-hidden="true" className="h-5 w-5" />
                <span>Coba Lagi</span>
              </button>
            </div>
          )}

          {loadState.kind === 'idle' && messages.length === 0 && !isSubmitting && (
            <QuickTopicChips
              disabled={isDisclaimerMandatory || isSubmitting}
              onSelectPrompt={handleSelectQuickTopic}
            />
          )}

          {loadState.kind === 'idle' && (messages.length > 0 || isSubmitting) && (
            <MessageList
              messages={messages}
              isTyping={isSubmitting}
              streamingMessageId={streamingMessageId}
              updatingFeedbackMessageId={updatingFeedbackMessageId}
              onSubmitFeedback={(targetMessageId, nextFeedback) => {
                void updateFeedback(targetMessageId, nextFeedback);
              }}
            />
          )}
        </main>

        <ChatInputBar
          draftMessage={draftMessage}
          onDraftMessageChange={setDraftMessage}
          onSendMessage={sendMessage}
          isSubmitting={isSubmitting}
          isDisclaimerRequired={isDisclaimerMandatory}
          isEmergencyLocked={isEmergencyLocked}
          onUnlockEmergency={unlockEmergencyInput}
        />
      </div>

      <DisclaimerModal
        isOpen={isDisclaimerMandatory || isInfoDisclaimerOpen}
        isMandatory={isDisclaimerMandatory}
        onAccepted={() => {
          setHasAcceptedThisVisit(true);
        }}
        onClose={() => {
          setIsInfoDisclaimerOpen(false);
        }}
      />
    </div>
  );
}
