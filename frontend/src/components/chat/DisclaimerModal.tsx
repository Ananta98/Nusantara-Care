import { Info, PhoneCall, ShieldAlert, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { markDisclaimerAcceptedLocally } from '../../utils/disclaimerStorage';

export interface DisclaimerModalProps {
  readonly isOpen: boolean;
  readonly isMandatory: boolean;
  readonly onAccepted?: () => void;
  readonly onClose?: () => void;
}

export function DisclaimerModal({
  isOpen,
  isMandatory,
  onAccepted,
  onClose,
}: DisclaimerModalProps): ReactNode {
  const { authState, setAuthenticatedUser } = useAuth();
  const { showSuccessToast } = useToast();

  if (!isOpen) {
    return null;
  }

  const handleAcceptDisclaimer = (): void => {
    if (authState.kind === 'authenticated') {
      markDisclaimerAcceptedLocally(authState.user.id);
      setAuthenticatedUser({
        ...authState.user,
        disclaimer_accepted_at: new Date().toISOString(),
      });
    }

    onAccepted?.();
    showSuccessToast('Disclaimer medis disetujui. Anda dapat memulai obrolan.');
    onClose?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-modal-title"
      aria-describedby="disclaimer-modal-subtitle"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
    >
      <div className="flex w-full max-w-lg flex-col gap-6 rounded-nc border border-rule bg-sheet p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-nc bg-warn-bg text-warn-border"
            >
              <ShieldAlert className="h-6 w-6" />
            </span>
            <div className="flex flex-col gap-2">
              <h2 id="disclaimer-modal-title" className="m-0 text-subhead font-bold text-ink">
                Persetujuan Batasan Medis
              </h2>
              <p id="disclaimer-modal-subtitle" className="m-0 text-meta text-ink-muted">
                {isMandatory
                  ? 'Wajib disetujui satu kali sebelum memulai obrolan AI'
                  : 'Informasi batasan layanan Nusantara Care'}
              </p>
            </div>
          </div>

          {!isMandatory && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup informasi disclaimer"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-nc text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          )}
        </div>

        <ul className="m-0 flex list-none flex-col gap-4 rounded-nc bg-sand p-4 text-body text-ink">
          <li className="flex items-start gap-4">
            <Info aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <span>
              Nusantara Care adalah asisten informasi kesehatan berbasis AI dan{' '}
              <strong className="font-semibold">bukan pengganti dokter</strong>.
            </span>
          </li>
          <li className="flex items-start gap-4">
            <Info aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <span>
              AI <strong className="font-semibold">tidak memberikan diagnosis medis pasti</strong>{' '}
              dan <strong className="font-semibold">tidak meresepkan obat</strong>.
            </span>
          </li>
          <li className="flex items-start gap-4">
            <PhoneCall aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-error-border" />
            <span>
              Untuk kondisi gawat darurat, segera ke{' '}
              <strong className="font-semibold">IGD terdekat</strong> atau hubungi{' '}
              <strong className="font-mono font-semibold">118 / 119 / 112</strong>.
            </span>
          </li>
        </ul>

        {isMandatory ? (
          <button
            type="button"
            onClick={handleAcceptDisclaimer}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-nc bg-primary px-6 text-body font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Saya Mengerti &amp; Setuju
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-nc border border-rule-strong bg-sheet px-6 text-body font-semibold text-ink transition-colors hover:bg-canvas"
          >
            Tutup
          </button>
        )}
      </div>
    </div>
  );
}
