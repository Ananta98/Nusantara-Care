import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function NotFoundPage(): ReactNode {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas p-6 text-center text-ink">
      <p className="m-0 font-mono text-meta font-semibold text-primary">404</p>
      <h1 className="m-0 text-heading font-bold text-ink">Halaman Tidak Ditemukan</h1>
      <p className="m-0 max-w-md text-body text-ink-muted">
        Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        to="/"
        className="inline-flex min-h-12 items-center justify-center rounded-nc bg-primary px-6 text-body font-semibold text-white transition-colors hover:bg-primary-hover"
      >
        Kembali ke Beranda
      </Link>
    </main>
  );
}
