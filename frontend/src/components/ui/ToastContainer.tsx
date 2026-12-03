import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useToast } from '../../hooks/useToast';

export function ToastContainer(): ReactNode {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-50 flex w-[calc(100vw-32px)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toastItem) => {
        const isSuccessToast = toastItem.variant === 'success';
        const surfaceClasses = isSuccessToast
          ? 'bg-success-bg border-success-border text-success-ink'
          : 'bg-error-bg border-error-border text-error-ink';

        return (
          <div
            key={toastItem.id}
            role={isSuccessToast ? 'status' : 'alert'}
            className={`flex items-center justify-between gap-2 rounded-nc border px-4 py-2 text-meta font-medium shadow-sm ${surfaceClasses}`}
          >
            <p className="m-0">{toastItem.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toastItem.id)}
              aria-label="Tutup notifikasi"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-nc transition-opacity hover:opacity-80"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
