import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface RoutePlaceholderPageProps {
  readonly title: string;
  readonly description: string;
}

export function RoutePlaceholderPage({
  title,
  description,
}: RoutePlaceholderPageProps): ReactNode {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas p-6 text-center text-ink">
      <h1 className="m-0 text-heading font-bold text-ink">{title}</h1>
      <p className="m-0 max-w-md text-body text-ink-muted">{description}</p>
      <Link
        to="/"
        className="inline-flex min-h-12 items-center justify-center rounded-nc border border-rule-strong bg-sheet px-6 text-body font-medium text-ink transition-colors hover:bg-sand"
      >
        Kembali ke Beranda
      </Link>
    </main>
  );
}
