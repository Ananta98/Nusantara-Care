import { Info } from 'lucide-react';
import type { ReactNode } from 'react';

export interface MedicalDisclaimerBannerProps {
  readonly onOpenDisclaimer: () => void;
}

export function MedicalDisclaimerBanner({
  onOpenDisclaimer,
}: MedicalDisclaimerBannerProps): ReactNode {
  return (
    <div
      role="note"
      aria-label="Disclaimer medis"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-warn-border/40 bg-warn-bg px-4 py-2 text-meta text-warn-ink lg:px-6"
    >
      <div className="flex items-center gap-2">
        <Info aria-hidden="true" className="h-4 w-4 shrink-0 text-warn-border" />
        <p className="m-0 font-medium">
          Informasi dari Nusantara Care bersifat edukatif dan bukan pengganti konsultasi dokter.
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenDisclaimer}
        className="inline-flex min-h-12 items-center rounded-nc px-2 text-meta font-semibold text-warn-ink underline transition-opacity hover:opacity-80"
      >
        Baca Disclaimer
      </button>
    </div>
  );
}
