import { AlertCircle, Plus, RefreshCw } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { EmptySearchState } from '../../components/history/EmptySearchState';
import { HistoryList } from '../../components/history/HistoryList';
import { HistorySearchBar } from '../../components/history/HistorySearchBar';
import { AppShell } from '../../components/layout/AppShell';
import { useChatSessions } from '../../hooks/useChatSessions';

function HistorySkeleton(): ReactNode {
  return (
    <div
      role="status"
      aria-label="Memuat riwayat obrolan"
      aria-busy="true"
      className="flex flex-col overflow-hidden rounded-nc border border-rule bg-sheet"
    >
      <div className="border-b border-rule bg-sand px-6 py-2">
        <div className="h-4 w-24 animate-pulse rounded-nc bg-sheet/80" />
      </div>
      <div className="flex flex-col gap-4 border-b border-rule px-6 py-4">
        <div className="h-6 w-2/3 animate-pulse rounded-nc bg-sand" />
        <div className="h-4 w-full animate-pulse rounded-nc bg-sand" />
        <div className="h-4 w-32 animate-pulse rounded-nc bg-sand" />
      </div>
      <div className="flex flex-col gap-4 px-6 py-4">
        <div className="h-6 w-1/2 animate-pulse rounded-nc bg-sand" />
        <div className="h-4 w-5/6 animate-pulse rounded-nc bg-sand" />
        <div className="h-4 w-28 animate-pulse rounded-nc bg-sand" />
      </div>
    </div>
  );
}

export function HistoryPage(): ReactNode {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const { sessionsState, deletingSessionId, reloadSessions, removeSession } = useChatSessions({
    searchQuery,
  });

  const isEmptyState =
    sessionsState.kind === 'success' && sessionsState.sessions.length === 0;

  const mobileStatusText =
    sessionsState.kind === 'loading'
      ? 'Memuat...'
      : sessionsState.kind === 'success'
        ? `${sessionsState.sessions.length} hasil`
        : undefined;

  return (
    <AppShell mobileTitle="Riwayat Obrolan" mobileStatusText={mobileStatusText}>
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="m-0 text-heading font-bold text-ink">Riwayat Obrolan</h1>
            <p className="m-0 text-body text-ink-muted">
              Buka kembali sesi lama untuk membaca ulang rujukan dan saran kesehatan.
            </p>
          </div>

          {!isEmptyState && (
            <Link
              to="/chat"
              className="hidden min-h-12 items-center justify-center gap-2 rounded-nc bg-primary px-6 text-body font-semibold text-white transition-colors hover:bg-primary-hover lg:inline-flex"
            >
              <Plus aria-hidden="true" className="h-5 w-5" />
              <span>Obrolan Baru</span>
            </Link>
          )}
        </header>

        <HistorySearchBar searchQuery={searchQuery} onSearchQueryChange={setSearchQuery} />

        {sessionsState.kind === 'loading' && <HistorySkeleton />}

        {sessionsState.kind === 'error' && (
          <div
            role="alert"
            className="flex flex-col items-start gap-4 rounded-nc border border-error-border bg-error-bg p-6 text-error-ink"
          >
            <div className="flex items-start gap-2">
              <AlertCircle aria-hidden="true" className="h-5 w-5 shrink-0 text-error-border" />
              <div className="flex flex-col gap-2">
                <h2 className="m-0 text-body font-semibold text-error-ink">
                  Gagal memuat riwayat obrolan
                </h2>
                <p className="m-0 text-meta text-error-ink">{sessionsState.message}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                void reloadSessions();
              }}
              className="inline-flex min-h-12 items-center gap-2 rounded-nc border border-error-border bg-sheet px-4 text-body font-semibold text-error-ink transition-colors hover:bg-error-bg"
            >
              <RefreshCw aria-hidden="true" className="h-5 w-5" />
              <span>Coba Lagi</span>
            </button>
          </div>
        )}

        {sessionsState.kind === 'success' && isEmptyState && (
          <EmptySearchState
            searchQuery={searchQuery}
            onResetSearch={() => {
              setSearchQuery('');
            }}
          />
        )}

        {sessionsState.kind === 'success' && !isEmptyState && (
          <HistoryList
            sessions={sessionsState.sessions}
            deletingSessionId={deletingSessionId}
            onDeleteSession={removeSession}
          />
        )}
      </div>

      {!isEmptyState && (
        <Link
          to="/chat"
          aria-label="Obrolan Baru"
          className="fixed right-4 bottom-20 z-20 inline-flex min-h-14 items-center justify-center gap-2 rounded-nc bg-primary px-6 text-body font-semibold text-white shadow-lg transition-colors hover:bg-primary-hover lg:hidden"
        >
          <Plus aria-hidden="true" className="h-5 w-5" />
          <span>Obrolan Baru</span>
        </Link>
      )}
    </AppShell>
  );
}
