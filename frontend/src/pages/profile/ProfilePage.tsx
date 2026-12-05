import { AlertTriangle, Info, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../../components/layout/AppShell';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

function buildInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter((segment) => segment.length > 0);

  if (parts.length === 0) {
    return 'NC';
  }

  const firstChar = parts[0]?.charAt(0) ?? '';
  const secondChar = parts.length > 1 ? (parts[1]?.charAt(0) ?? '') : '';
  return `${firstChar}${secondChar}`.toUpperCase();
}

export function ProfilePage(): ReactNode {
  const navigate = useNavigate();
  const { authState, signOut } = useAuth();
  const { showSuccessToast, showErrorToast } = useToast();
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const authenticatedUser = authState.kind === 'authenticated' ? authState.user : null;

  const handleLogoutClick = async (): Promise<void> => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    try {
      await signOut();
      showSuccessToast('Anda berhasil keluar dari akun.');
      await navigate('/login', { replace: true });
    } catch {
      showErrorToast('Sesi ditutup di perangkat ini. Silakan masuk kembali.');
      await navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <AppShell mobileStatusText="Profil & Tentang">
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="m-0 text-heading font-bold text-ink">Profil &amp; Tentang</h1>
          <p className="m-0 text-body text-ink-muted">
            Kelola informasi akun Nusantara Care Anda dan baca panduan keselamatan medis.
          </p>
        </header>

        {authenticatedUser !== null && (
          <section
            aria-labelledby="profile-account-heading"
            className="flex flex-col gap-6 rounded-nc border border-rule bg-sheet p-6"
          >
            <div className="flex flex-wrap items-center gap-4 border-b border-rule pb-6">
              <div
                aria-hidden="true"
                className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-nc bg-shell font-mono text-subhead font-bold text-gold"
              >
                {buildInitials(authenticatedUser.full_name)}
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <h2 id="profile-account-heading" className="m-0 text-subhead font-bold text-ink">
                  {authenticatedUser.full_name}
                </h2>
                <p className="m-0 truncate text-body text-ink-muted">{authenticatedUser.email}</p>
              </div>
            </div>

            <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2 rounded-nc border border-rule bg-canvas p-4">
                <dt className="text-meta font-semibold text-ink-muted">Nama Lengkap</dt>
                <dd className="m-0 text-body font-medium text-ink">
                  {authenticatedUser.full_name}
                </dd>
              </div>
              <div className="flex flex-col gap-2 rounded-nc border border-rule bg-canvas p-4">
                <dt className="text-meta font-semibold text-ink-muted">Email Terdaftar</dt>
                <dd className="m-0 break-all text-body font-medium text-ink">
                  {authenticatedUser.email}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
              <div className="flex items-center gap-2 text-meta text-ink-muted">
                <ShieldCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                <span>Autentikasi aman berbasis cookie HttpOnly aktif</span>
              </div>

              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => {
                  void handleLogoutClick();
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-nc border border-error-border bg-sheet px-6 text-body font-semibold text-error-ink transition-colors hover:bg-error-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error-border disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoggingOut ? (
                  <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />
                ) : (
                  <LogOut aria-hidden="true" className="h-5 w-5" />
                )}
                <span>{isLoggingOut ? 'Sedang keluar...' : 'Keluar dari Akun'}</span>
              </button>
            </div>
          </section>
        )}

        <section
          aria-labelledby="about-nusantara-heading"
          className="flex flex-col gap-6 rounded-nc border border-rule bg-sheet p-6"
        >
          <div className="flex items-center gap-2">
            <Info aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
            <h2 id="about-nusantara-heading" className="m-0 text-subhead font-bold text-ink">
              Tentang Nusantara Care
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-nc bg-sand p-4">
              <p className="m-0 text-meta font-semibold text-ink-muted">Identitas Pembuat</p>
              <p className="mt-2 mb-0 text-body font-semibold text-ink">
                Tim Pengembang Nusantara Care
              </p>
            </div>
            <div className="rounded-nc bg-sand p-4">
              <p className="m-0 text-meta font-semibold text-ink-muted">Versi Aplikasi</p>
              <p className="mt-2 mb-0 font-mono text-body font-semibold text-ink">v1.0.0 MVP</p>
            </div>
          </div>

          <div
            role="note"
            className="flex flex-col gap-4 rounded-nc border border-warn-border bg-warn-bg p-6 text-warn-ink"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle aria-hidden="true" className="h-5 w-5 shrink-0 text-warn-border" />
              <h3 className="m-0 text-body font-bold text-warn-ink">Disclaimer Medis</h3>
            </div>
            <ol className="m-0 flex list-decimal flex-col gap-2 pl-6 text-body text-warn-ink">
              <li>
                Nusantara Care adalah asisten informasi kesehatan awal berbasis AI dan{' '}
                <strong>bukan pengganti dokter</strong> atau tenaga medis profesional.
              </li>
              <li>
                AI <strong>tidak memberikan diagnosis medis pasti</strong> dan{' '}
                <strong>tidak meresepkan obat</strong>, antibiotik, maupun dosis obat spesifik.
              </li>
              <li>
                Untuk kondisi gawat darurat, segera menuju <strong>IGD rumah sakit terdekat</strong>{' '}
                atau hubungi <span className="font-mono font-semibold">118 / 119 / 112</span>.
              </li>
            </ol>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
