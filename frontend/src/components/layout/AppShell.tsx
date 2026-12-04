import { History, Home, Plus, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface NavigationItem {
  readonly to: '/dashboard' | '/history' | '/profile';
  readonly desktopLabel: string;
  readonly mobileLabel: string;
  readonly icon: 'dashboard' | 'history' | 'profile';
}

const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  {
    to: '/dashboard',
    desktopLabel: 'Dashboard',
    mobileLabel: 'Dashboard',
    icon: 'dashboard',
  },
  {
    to: '/history',
    desktopLabel: 'Riwayat Obrolan',
    mobileLabel: 'Riwayat',
    icon: 'history',
  },
  {
    to: '/profile',
    desktopLabel: 'Profil & Tentang',
    mobileLabel: 'Profil',
    icon: 'profile',
  },
];

function renderNavIcon(iconKind: NavigationItem['icon']): ReactNode {
  switch (iconKind) {
    case 'dashboard':
      return <Home aria-hidden="true" className="h-5 w-5 shrink-0" />;
    case 'history':
      return <History aria-hidden="true" className="h-5 w-5 shrink-0" />;
    case 'profile':
      return <User aria-hidden="true" className="h-5 w-5 shrink-0" />;
    default: {
      const exhaustiveCheck: never = iconKind;
      return exhaustiveCheck;
    }
  }
}

function getUserInitials(fullName: string): string {
  const nameParts = fullName
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);

  if (nameParts.length === 0) {
    return 'NC';
  }

  const firstInitial = nameParts[0]?.charAt(0) ?? '';
  const secondInitial = nameParts.length > 1 ? (nameParts[1]?.charAt(0) ?? '') : '';
  return `${firstInitial}${secondInitial}`.toUpperCase();
}

export interface AppShellProps {
  readonly mobileTitle?: string;
  readonly mobileStatusText?: string;
  readonly children: ReactNode;
}

export function AppShell({
  mobileTitle = 'Nusantara Care',
  mobileStatusText,
  children,
}: AppShellProps): ReactNode {
  const { authState } = useAuth();
  const authenticatedUser = authState.kind === 'authenticated' ? authState.user : null;

  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      {/* Desktop Fixed Sidebar (248px) */}
      <aside
        aria-label="Navigasi utama"
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[248px] lg:shrink-0 lg:flex-col lg:justify-between lg:bg-shell lg:text-shell-ink"
      >
        <div className="flex flex-col gap-8 p-6">
          <Link
            to="/dashboard"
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

          <nav aria-label="Menu sidebar" className="flex flex-col gap-2">
            {NAVIGATION_ITEMS.map((navItem) => (
              <NavLink
                key={navItem.to}
                to={navItem.to}
                className={({ isActive }) =>
                  `flex min-h-12 items-center justify-between gap-2 rounded-nc px-4 text-body transition-colors ${
                    isActive
                      ? 'bg-shell-elevated font-semibold text-shell-ink'
                      : 'text-shell-muted hover:bg-shell-elevated/60 hover:text-shell-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-4">
                      {renderNavIcon(navItem.icon)}
                      <span>{navItem.desktopLabel}</span>
                    </span>
                    {isActive && (
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-gold" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {authenticatedUser !== null && (
          <div className="border-t border-shell-border p-4">
            <Link
              to="/profile"
              className="flex min-h-12 items-center gap-4 rounded-nc p-2 transition-colors hover:bg-shell-elevated"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-nc bg-shell-elevated font-mono text-meta font-semibold text-gold"
              >
                {getUserInitials(authenticatedUser.full_name)}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-meta font-semibold text-shell-ink">
                  {authenticatedUser.full_name}
                </span>
                <span className="truncate text-meta text-shell-muted">
                  {authenticatedUser.email}
                </span>
              </span>
            </Link>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Anchor Bar (64px) */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 bg-shell px-4 text-shell-ink lg:hidden">
          <Link
            to="/dashboard"
            className="inline-flex min-h-12 items-center gap-2 rounded-nc text-subhead font-bold text-shell-ink"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-nc bg-shell-elevated text-gold"
            >
              <Plus className="h-5 w-5 stroke-[2.5]" />
            </span>
            <span>{mobileTitle}</span>
          </Link>

          {mobileStatusText && (
            <span className="text-meta text-shell-muted" aria-live="polite">
              {mobileStatusText}
            </span>
          )}
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-36 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (64px) */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-30 h-16 border-t border-rule bg-sheet px-2 py-2 lg:hidden"
      >
        <ul className="m-0 grid h-full list-none grid-cols-3 gap-2 p-0">
          {NAVIGATION_ITEMS.map((navItem) => (
            <li key={navItem.to} className="flex">
              <NavLink
                to={navItem.to}
                className={({ isActive }) =>
                  `flex min-h-12 w-full flex-col items-center justify-center rounded-nc text-meta transition-colors ${
                    isActive
                      ? 'bg-primary-tint font-semibold text-primary-ink'
                      : 'text-ink-muted hover:bg-canvas hover:text-ink'
                  }`
                }
              >
                {renderNavIcon(navItem.icon)}
                <span>{navItem.mobileLabel}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
