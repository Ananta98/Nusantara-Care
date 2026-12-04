import { AlertCircle, ArrowRight, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ChatSessionSummary, SessionId } from '../../types/chat.types';
import { formatHistoryRowTime, groupSessionsByDate } from '../../utils/dateFormat';

export interface HistoryListProps {
  readonly sessions: readonly ChatSessionSummary[];
  readonly deletingSessionId: SessionId | null;
  readonly onDeleteSession: (targetSessionId: SessionId) => Promise<boolean>;
}

export function HistoryList({
  sessions,
  deletingSessionId,
  onDeleteSession,
}: HistoryListProps): ReactNode {
  const [pendingDeleteSession, setPendingDeleteSession] = useState<ChatSessionSummary | null>(null);
  const groupedSessions = groupSessionsByDate(sessions);

  const handleConfirmDelete = async (): Promise<void> => {
    if (pendingDeleteSession === null) {
      return;
    }

    const didDelete = await onDeleteSession(pendingDeleteSession.id);
    if (didDelete) {
      setPendingDeleteSession(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="overflow-hidden rounded-nc border border-rule bg-sheet">
        {groupedSessions.map((sessionGroup) => (
          <section key={sessionGroup.key} aria-labelledby={`history-group-${sessionGroup.key}`}>
            <div className="border-b border-rule bg-sand px-6 py-2">
              <h2
                id={`history-group-${sessionGroup.key}`}
                className="m-0 text-meta font-semibold tracking-wide text-ink-muted uppercase"
              >
                {sessionGroup.label}
              </h2>
            </div>

            <ul className="m-0 flex list-none flex-col divide-y divide-rule p-0">
              {sessionGroup.sessions.map((sessionSummary) => {
                const isBeingDeleted = deletingSessionId === sessionSummary.id;

                return (
                  <li
                    key={sessionSummary.id}
                    className="flex flex-col gap-4 px-6 py-4 transition-colors hover:bg-canvas/50 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:items-start md:gap-6">
                      <span className="shrink-0 font-mono text-meta font-semibold text-ink md:w-20 md:pt-1">
                        {formatHistoryRowTime(sessionSummary.updated_at)}
                      </span>

                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <Link
                          to={`/chat/${sessionSummary.id}`}
                          className="truncate text-body font-semibold text-ink hover:text-primary hover:underline"
                        >
                          {sessionSummary.title}
                        </Link>
                        {sessionSummary.last_message_preview && (
                          <p className="m-0 line-clamp-2 text-meta text-ink-muted">
                            {sessionSummary.last_message_preview}
                          </p>
                        )}
                        <p className="m-0 text-meta font-semibold text-ink-muted">
                          {sessionSummary.message_count} pesan
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-2">
                      <Link
                        to={`/chat/${sessionSummary.id}`}
                        className="inline-flex min-h-12 items-center gap-2 rounded-nc px-4 text-body font-semibold text-ink transition-colors hover:bg-canvas hover:text-primary"
                      >
                        <span>Buka</span>
                        <ArrowRight aria-hidden="true" className="h-5 w-5 text-primary" />
                      </Link>

                      <button
                        type="button"
                        disabled={isBeingDeleted}
                        onClick={() => {
                          setPendingDeleteSession(sessionSummary);
                        }}
                        aria-label={`Hapus sesi ${sessionSummary.title}`}
                        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-nc border border-rule bg-canvas text-ink-muted transition-colors hover:border-error-border hover:bg-error-bg hover:text-error-ink disabled:opacity-50"
                      >
                        <Trash2 aria-hidden="true" className="h-5 w-5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {pendingDeleteSession !== null && (
        <div
          role="alertdialog"
          aria-modal="false"
          aria-labelledby="delete-confirm-title"
          aria-describedby="delete-confirm-desc"
          className="flex flex-col justify-between gap-4 rounded-nc border border-error-border bg-error-bg p-4 md:flex-row md:items-center md:px-6"
        >
          <div className="flex items-start gap-4">
            <AlertCircle
              aria-hidden="true"
              className="mt-1 h-5 w-5 shrink-0 text-error-border"
            />
            <div className="flex flex-col gap-2">
              <p id="delete-confirm-title" className="m-0 text-body font-semibold text-error-ink">
                Konfirmasi Hapus: &ldquo;{pendingDeleteSession.title}&rdquo;?
              </p>
              <p id="delete-confirm-desc" className="m-0 text-meta text-error-ink">
                Riwayat percakapan yang dihapus tidak dapat dikembalikan.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={deletingSessionId !== null}
              onClick={() => {
                setPendingDeleteSession(null);
              }}
              className="inline-flex min-h-12 items-center justify-center rounded-nc border border-rule-strong bg-sheet px-4 text-body font-semibold text-ink transition-colors hover:bg-canvas disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={deletingSessionId !== null}
              onClick={() => {
                void handleConfirmDelete();
              }}
              className="inline-flex min-h-12 items-center justify-center rounded-nc bg-emergency-head px-4 text-body font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {deletingSessionId === pendingDeleteSession.id ? 'Menghapus...' : 'Hapus Sesi'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
