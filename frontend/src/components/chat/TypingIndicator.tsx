import type { ReactNode } from 'react';

export function TypingIndicator(): ReactNode {
  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-4 self-start rounded-nc border border-rule bg-sheet px-4 py-4 text-meta font-medium text-ink-muted"
    >
      <span aria-hidden="true" className="inline-flex items-center gap-2">
        <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
      </span>
      <span>Nusantara Care sedang mengetik jawaban...</span>
    </div>
  );
}
