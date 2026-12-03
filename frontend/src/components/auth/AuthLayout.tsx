import { CheckCircle2, Lock, Plus, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AuthHighlight {
  readonly id: string;
  readonly icon: 'privacy' | 'session' | 'safety';
  readonly text: string;
}

const AUTH_HIGHLIGHTS: readonly AuthHighlight[] = [
  {
    id: 'privacy',
    icon: 'privacy',
    text: 'Riwayat konsultasi tersimpan aman dan hanya dapat dilihat oleh akun Anda.',
  },
  {
    id: 'session',
    icon: 'session',
    text: 'Sesi login terlindungi secara otomatis dan privat di perangkat Anda.',
  },
  {
    id: 'safety',
    icon: 'safety',
    text: 'Pagar keselamatan medis & peringatan darurat 118/119/112 selalu aktif.',
  },
];

function renderHighlightIcon(iconKind: AuthHighlight['icon']): ReactNode {
  switch (iconKind) {
    case 'privacy':
      return <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0 text-gold" />;
    case 'session':
      return <Lock aria-hidden="true" className="h-5 w-5 shrink-0 text-gold" />;
    case 'safety':
      return <ShieldAlert aria-hidden="true" className="h-5 w-5 shrink-0 text-gold" />;
    default: {
      const exhaustiveCheck: never = iconKind;
      return exhaustiveCheck;
    }
  }
}

export interface AuthLayoutProps {
  readonly heading: string;
  readonly subtitle: string;
  readonly mobileHeaderActionLabel: string;
  readonly mobileHeaderActionTo: string;
  readonly children: ReactNode;
}

export function AuthLayout({
  heading,
  subtitle,
  mobileHeaderActionLabel,
  mobileHeaderActionTo,
  children,
}: AuthLayoutProps): ReactNode {
  return (
    <div className="min-h-screen bg-sheet text-ink lg:grid lg:grid-cols-12">
      {/* Mobile Header Anchor Bar */}
      <header className="bg-shell px-4 py-4 text-shell-ink lg:hidden">
        <div className="flex min-h-12 items-center justify-between gap-4">
          <Link
            to="/"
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

          <Link
            to={mobileHeaderActionTo}
            className="inline-flex min-h-12 items-center justify-center rounded-nc px-2 text-body font-semibold text-gold hover:underline"
          >
            {mobileHeaderActionLabel}
          </Link>
        </div>

        <div className="mt-4 flex flex-col gap-2 pb-2">
          <h1 className="m-0 text-heading font-bold text-shell-ink">{heading}</h1>
          <p className="m-0 text-meta text-shell-muted">{subtitle}</p>
        </div>
      </header>

      {/* Desktop Left Editorial Pine Panel */}
      <aside
        aria-label="Informasi keamanan Nusantara Care"
        className="hidden bg-shell p-12 text-shell-ink lg:col-span-5 lg:flex lg:flex-col lg:justify-between"
      >
        <div>
          <Link
            to="/"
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
        </div>

        <div className="flex flex-col gap-6">
          <h2 className="m-0 text-heading font-bold text-shell-ink">
            Pendamping Informasi Kesehatan Pribadi yang Privat
          </h2>

          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {AUTH_HIGHLIGHTS.map((highlight) => (
              <li key={highlight.id} className="flex items-start gap-4 text-body text-shell-muted">
                {renderHighlightIcon(highlight.icon)}
                <span>{highlight.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <footer className="border-t border-shell-border pt-6 text-meta text-shell-muted">
          Tim Pengembang Nusantara Care &bull; Indonesia
        </footer>
      </aside>

      {/* Right / Main Form Sheet */}
      <main className="flex flex-col justify-center bg-sheet px-4 py-6 lg:col-span-7 lg:px-12 lg:py-12">
        <div className="mx-auto flex w-full max-w-[440px] flex-col gap-6">
          <div className="hidden flex-col gap-2 lg:flex">
            <h1 className="m-0 text-heading font-bold text-ink">{heading}</h1>
            <p className="m-0 text-body text-ink-muted">{subtitle}</p>
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}
