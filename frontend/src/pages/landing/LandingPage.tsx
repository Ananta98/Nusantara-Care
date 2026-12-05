import { Loader2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { fetchCurrentUser } from '../../services/auth.api';

interface HighlightItem {
  readonly indexLabel: string;
  readonly title: string;
  readonly description: string;
}

const LANDING_HIGHLIGHTS: readonly HighlightItem[] = [
  {
    indexLabel: '01',
    title: 'Rujukan Sumber Jelas',
    description: 'Setiap jawaban dilengkapi rujukan informasi kesehatan yang mudah dibaca.',
  },
  {
    indexLabel: '02',
    title: 'Ramah Usia 18–60 Tahun',
    description: 'Tampilan bersih, teks jelas, dan tombol lega yang nyaman di HP maupun desktop.',
  },
  {
    indexLabel: '03',
    title: 'Siaga Darurat 118 / 119 / 112',
    description: 'Deteksi gejala bahaya otomatis dengan akses cepat ke layanan gawat darurat.',
  },
];

export function LandingPage(): ReactNode {
  const navigate = useNavigate();
  const { setAuthenticatedUser, clearAuthenticatedUser } = useAuth();
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(false);

  const handleStartConsultation = async (): Promise<void> => {
    if (isCheckingSession) {
      return;
    }

    setIsCheckingSession(true);
    try {
      const authenticatedUser = await fetchCurrentUser();
      setAuthenticatedUser(authenticatedUser);
      await navigate('/dashboard');
    } catch {
      clearAuthenticatedUser();
      await navigate('/login');
    } finally {
      setIsCheckingSession(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-rule bg-sheet">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 lg:px-8">
          <Link
            to="/"
            className="flex min-h-12 items-center gap-2 rounded-nc text-subhead font-bold text-shell"
          >
            <span
              aria-hidden="true"
              className="inline-block h-4 w-4 rounded-nc bg-primary"
            />
            <span>Nusantara Care</span>
          </Link>
          <nav aria-label="Navigasi utama" className="flex items-center gap-2">
            <Link
              to="/login"
              className="inline-flex min-h-12 items-center justify-center rounded-nc border border-rule-strong bg-sheet px-4 text-body font-medium text-ink transition-colors hover:bg-sand"
            >
              Masuk
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 lg:px-8 lg:py-12">
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-6 lg:col-span-7">
            <h1 className="m-0 text-heading font-bold text-ink">
              Informasi Kesehatan Awal yang Hangat, Jelas, dan Terarah
            </h1>
            <p className="m-0 text-body text-ink-muted">
              Nusantara Care membantu Anda memahami keluhan kesehatan ringan sehari-hari dengan
              bahasa Indonesia yang mudah dipahami serta pengingat keselamatan medis yang jelas.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                disabled={isCheckingSession}
                onClick={() => {
                  void handleStartConsultation();
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-nc bg-primary px-6 text-body font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCheckingSession && <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />}
                <span>{isCheckingSession ? 'Memeriksa sesi...' : 'Mulai Konsultasi'}</span>
              </button>
            </div>

            <ol className="m-0 flex list-none flex-col divide-y divide-rule border-t border-b border-rule p-0">
              {LANDING_HIGHLIGHTS.map((highlight) => (
                <li key={highlight.indexLabel} className="flex items-start gap-4 py-4">
                  <span className="font-mono text-meta font-semibold text-primary">
                    {highlight.indexLabel}
                  </span>
                  <div className="flex flex-col gap-2">
                    <h2 className="m-0 text-body font-semibold text-ink">{highlight.title}</h2>
                    <p className="m-0 text-meta text-ink-muted">{highlight.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside
            aria-label="Pratinjau jawaban Nusantara Care"
            className="flex flex-col justify-between gap-6 rounded-nc bg-shell p-6 text-shell-ink lg:col-span-5 lg:p-8"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-meta text-shell-muted">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gold" />
                <span>Pratinjau Konsultasi AI</span>
              </div>
              <div className="rounded-nc border border-shell-border bg-shell-elevated p-4 text-body text-shell-ink">
                &ldquo;Demam ringan sejak tadi malam, apa langkah perawatan awal di rumah?&rdquo;
              </div>
              <div className="rounded-nc bg-sheet p-4 text-body text-ink">
                <p className="m-0">
                  Pastikan tubuh cukup istirahat dan minum air putih hangat secara teratur [1].
                  Kompres hangat di lipatan ketiak atau dahi dapat membantu rasa nyaman. Segera
                  periksa ke dokter jika demam bertahan lebih dari 3 hari.
                </p>
                <div className="mt-4 rounded-nc bg-sand p-2 font-mono text-meta text-ink">
                  [1] Kemenkes RI — Panduan Perawatan Demam Ringan
                </div>
              </div>
            </div>

            <div className="rounded-nc border border-warn-border bg-warn-bg p-4 text-meta text-warn-ink">
              Nusantara Care bersifat edukatif dan bukan pengganti konsultasi dokter. Untuk kondisi
              darurat, segera ke IGD atau hubungi <span className="font-mono font-semibold">118 / 119 / 112</span>.
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
