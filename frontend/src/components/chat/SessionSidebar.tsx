import { History, Home, Plus, User, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import type { ChatSessionSummary, SessionId } from '../../types/chat.types';
import { formatRelativeSessionTime } from '../../utils/dateFormat';

export interface SessionSidebarProps {
  readonly sessions: readonly ChatSessionSummary[];
  readonly activeSessionId: SessionId | null;
  readonly isMobileDrawerOpen: boolean;
  readonly onCloseMobileDrawer: () => void;
  readonly onStartNewChat: () => void;
}

function SidebarContent({
  sessions,
  activeSessionId,
  onCloseMobileDrawer,
  onStartNewChat,
}: Omit<SessionSidebarProps, 'isMobileDrawerOpen'>): ReactNode {
  return (
    <div className="flex h-full flex-col justify-between bg-shell text-shell-ink">
      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/dashboard"
            onClick={onCloseMobileDrawer}
            className="inline-flex min-h-12 items-center gap-2 rounded-nc text-subhead font-bold text-shell-ink"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-nc bg-shell-elevated text-gold"
            >
              <Plus className="h-5 w-5 stroke-[2.5]" />
            </span>
            <span>Nusantara Care</span>
          </Link>

          <button
            type="button"
            onClick={onCloseMobileDrawer}
            aria-label="Tutup daftar sesi"
            className="inline-flex h-12 w-12 items-center justify-center rounded-nc text-shell-ink transition-colors hover:bg-shell-elevated lg:hidden"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onStartNewChat();
            onCloseMobileDrawer();
          }}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-nc border border-shell-border bg-shell-elevated px-4 text-body font-semibold text-shell-ink transition-colors hover:bg-shell-border"
        >
          <Plus aria-hidden="true" className="h-5 w-5" />
          <span>Obrolan Baru</span>
        </button>

        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pt-2">
          <p className="m-0 px-2 text-meta font-semibold tracking-wide text-shell-muted uppercase">
            Riwayat Sesi
          </p>

          {sessions.length === 0 ? (
            <p className="m-0 px-2 py-2 text-meta text-shell-muted">
              Belum ada sesi tersimpan.
            </p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {sessions.map((sessionSummary) => {
                const isActive = activeSessionId === sessionSummary.id;

                return (
                  <li key={sessionSummary.id}>
                    <Link
                      to={`/chat/${sessionSummary.id}`}
                      onClick={onCloseMobileDrawer}
                      className={`flex min-h-12 flex-col justify-center rounded-nc px-4 py-2 transition-colors ${
                        isActive
                          ? 'bg-shell-elevated text-shell-ink'
                          : 'text-shell-muted hover:bg-shell-elevated/60 hover:text-shell-ink'
                      }`}
                    >
                      <span className="truncate text-meta font-semibold text-shell-ink">
                        {sessionSummary.title}
                      </span>
                      <span
                        className={`truncate font-mono text-meta ${
                          isActive ? 'text-gold' : 'text-shell-muted'
                        }`}
                      >
                        {formatRelativeSessionTime(sessionSummary.updated_at)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <nav
        aria-label="Navigasi utama"
        className="flex flex-col gap-2 border-t border-shell-border p-4"
      >
        <NavLink
          to="/dashboard"
          onClick={onCloseMobileDrawer}
          className="flex min-h-12 items-center gap-4 rounded-nc px-4 text-body text-shell-muted transition-colors hover:bg-shell-elevated hover:text-shell-ink"
        >
          <Home aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink
          to="/history"
          onClick={onCloseMobileDrawer}
          className="flex min-h-12 items-center gap-4 rounded-nc px-4 text-body text-shell-muted transition-colors hover:bg-shell-elevated hover:text-shell-ink"
        >
          <History aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>Riwayat Obrolan</span>
        </NavLink>
        <NavLink
          to="/profile"
          onClick={onCloseMobileDrawer}
          className="flex min-h-12 items-center gap-4 rounded-nc px-4 text-body text-shell-muted transition-colors hover:bg-shell-elevated hover:text-shell-ink"
        >
          <User aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>Profil &amp; Tentang</span>
        </NavLink>
      </nav>
    </div>
  );
}

export function SessionSidebar({
  sessions,
  activeSessionId,
  isMobileDrawerOpen,
  onCloseMobileDrawer,
  onStartNewChat,
}: SessionSidebarProps): ReactNode {
  return (
    <>
      {/* Desktop Fixed Sidebar (248px) */}
      <aside
        aria-label="Sidebar riwayat sesi"
        className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-[248px] lg:shrink-0"
      >
        <SidebarContent
          sessions={sessions}
          activeSessionId={activeSessionId}
          onCloseMobileDrawer={onCloseMobileDrawer}
          onStartNewChat={onStartNewChat}
        />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Daftar sesi obrolan">
          <div className="h-full w-[280px] max-w-[85vw] shadow-xl">
            <SidebarContent
              sessions={sessions}
              activeSessionId={activeSessionId}
              onCloseMobileDrawer={onCloseMobileDrawer}
              onStartNewChat={onStartNewChat}
            />
          </div>
          <button
            type="button"
            aria-label="Tutup panel samping"
            onClick={onCloseMobileDrawer}
            className="flex-1 bg-ink/60"
          />
        </div>
      )}
    </>
  );
}
