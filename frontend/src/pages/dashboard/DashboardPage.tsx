import { AlertCircle, Plus, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DashboardSkeleton } from '../../components/dashboard/DashboardSkeleton';
import { PopularFaqSection } from '../../components/dashboard/PopularFaqSection';
import { RecentChatsSection } from '../../components/dashboard/RecentChatsSection';
import { AppShell } from '../../components/layout/AppShell';
import { useAuth } from '../../hooks/useAuth';
import { useDashboardSummary } from '../../hooks/useDashboardSummary';
import type { PopularFaqTopic } from '../../types/chat.types';

export function DashboardPage(): ReactNode {
  const navigate = useNavigate();
  const { authState } = useAuth();
  const { dashboardState, reloadDashboard } = useDashboardSummary();

  const userDisplayName =
    authState.kind === 'authenticated' ? authState.user.full_name : 'Pengguna';

  const handleSelectTopic = (selectedTopic: PopularFaqTopic): void => {
    void navigate('/chat', {
      state: { initialPrompt: selectedTopic.prompt },
    });
  };

  return (
    <AppShell mobileStatusText={dashboardState.kind === 'loading' ? 'Memuat...' : undefined}>
      {dashboardState.kind === 'loading' && <DashboardSkeleton />}

      {dashboardState.kind === 'error' && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="m-0 text-heading font-bold text-ink">Halo, {userDisplayName}</h1>
            <p className="m-0 text-body text-ink-muted">
              Ringkasan riwayat dan topik kesehatan populer hari ini.
            </p>
          </div>

          <div
            role="alert"
            className="flex flex-col items-start gap-4 rounded-nc border border-error-border bg-error-bg p-6 text-error-ink"
          >
            <div className="flex items-start gap-2">
              <AlertCircle aria-hidden="true" className="h-5 w-5 shrink-0 text-error-border" />
              <div className="flex flex-col gap-2">
                <h2 className="m-0 text-body font-semibold text-error-ink">
                  Gagal memuat ringkasan dashboard
                </h2>
                <p className="m-0 text-meta text-error-ink">{dashboardState.message}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                void reloadDashboard();
              }}
              className="inline-flex min-h-12 items-center gap-2 rounded-nc border border-error-border bg-sheet px-4 text-body font-semibold text-error-ink transition-colors hover:bg-error-bg"
            >
              <RefreshCw aria-hidden="true" className="h-5 w-5" />
              <span>Coba Lagi</span>
            </button>
          </div>
        </div>
      )}

      {dashboardState.kind === 'success' && (
        <div className="flex flex-col gap-6">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <h1 className="m-0 text-heading font-bold text-ink">Halo, {userDisplayName}</h1>
              <p className="m-0 text-body text-ink-muted">
                Ringkasan riwayat dan topik kesehatan populer hari ini.
              </p>
            </div>

            {/* Desktop Primary CTA (+ Obrolan Baru) */}
            <Link
              to="/chat"
              className="hidden min-h-12 items-center justify-center gap-2 rounded-nc bg-primary px-6 text-body font-semibold text-white transition-colors hover:bg-primary-hover lg:inline-flex"
            >
              <Plus aria-hidden="true" className="h-5 w-5" />
              <span>Obrolan Baru</span>
            </Link>
          </header>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <RecentChatsSection
                recentSessions={dashboardState.summary.recent_sessions}
                totalSessions={dashboardState.summary.total_sessions}
              />
            </div>

            <div className="lg:col-span-5">
              <PopularFaqSection
                popularTopics={dashboardState.summary.popular_topics}
                onSelectTopic={handleSelectTopic}
              />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Primary FAB (+ Obrolan Baru, 56px height above 64px Bottom Nav) */}
      <Link
        to="/chat"
        aria-label="Obrolan Baru"
        className="fixed right-4 bottom-20 z-20 inline-flex min-h-14 items-center justify-center gap-2 rounded-nc bg-primary px-6 text-body font-semibold text-white shadow-lg transition-colors hover:bg-primary-hover lg:hidden"
      >
        <Plus aria-hidden="true" className="h-5 w-5" />
        <span>Obrolan Baru</span>
      </Link>
    </AppShell>
  );
}
