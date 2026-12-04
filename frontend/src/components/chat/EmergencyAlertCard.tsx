import { PhoneCall, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';

export interface EmergencyAlertCardProps {
  readonly content: string;
}

export function EmergencyAlertCard({ content }: EmergencyAlertCardProps): ReactNode {
  const paragraphs = content
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return (
    <div
      role="alert"
      className="overflow-hidden rounded-nc border-2 border-error-border bg-error-bg text-error-ink"
    >
      <div className="flex items-center gap-2 bg-emergency-head px-4 py-4 text-white">
        <ShieldAlert aria-hidden="true" className="h-5 w-5 shrink-0" />
        <h3 className="m-0 text-body font-bold text-white">Peringatan Darurat</h3>
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-2 text-body text-error-ink">
          {paragraphs.length > 0 ? (
            paragraphs.map((paragraphText, index) => (
              <p key={index} className="m-0 whitespace-pre-wrap">
                {paragraphText}
              </p>
            ))
          ) : (
            <p className="m-0">
              Gejala Anda memerlukan penanganan medis segera. Segera hubungi ambulans atau menuju
              IGD terdekat sekarang juga.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <a
            href="tel:119"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-nc bg-emergency-head px-4 text-body font-semibold text-white transition-opacity hover:opacity-90"
          >
            <PhoneCall aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span>Hubungi 119 (Ambulans)</span>
          </a>

          <div className="grid grid-cols-2 gap-2">
            <a
              href="tel:118"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-nc border border-error-border bg-sheet px-4 font-mono text-body font-semibold text-error-ink transition-colors hover:bg-error-bg"
            >
              <PhoneCall aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>118</span>
            </a>
            <a
              href="tel:112"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-nc border border-error-border bg-sheet px-4 font-mono text-body font-semibold text-error-ink transition-colors hover:bg-error-bg"
            >
              <PhoneCall aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>112</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
