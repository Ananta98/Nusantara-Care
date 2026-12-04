import { Plus, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface EmptySearchStateProps {
  readonly searchQuery: string;
  readonly onResetSearch: () => void;
}

export function EmptySearchState({
  searchQuery,
  onResetSearch,
}: EmptySearchStateProps): ReactNode {
  const trimmedQuery = searchQuery.trim();
  const isSearchEmpty = trimmedQuery.length > 0;

  return (
    <section
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-6 rounded-nc border border-rule bg-sheet px-6 py-12 text-center"
    >
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center justify-center gap-2 text-ink">
          <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-ink-muted" />
          <h2 className="m-0 text-subhead font-bold text-ink">
            {isSearchEmpty ? 'Pencarian Tidak Ditemukan' : 'Belum Ada Riwayat Obrolan'}
          </h2>
        </div>

        {isSearchEmpty ? (
          <p className="m-0 max-w-md text-body text-ink-muted">
            Tidak ada riwayat obrolan yang cocok dengan kata kunci{' '}
            <span className="font-semibold text-ink">&ldquo;{trimmedQuery}&rdquo;</span>.
          </p>
        ) : (
          <p className="m-0 max-w-md text-body text-ink-muted">
            Riwayat percakapan kesehatan Anda akan tersimpan di sini agar mudah dibaca ulang kapan
            saja.
          </p>
        )}
      </div>

      <div className="flex w-full max-w-xs flex-col items-center gap-2">
        <Link
          to="/chat"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-nc bg-primary px-6 text-body font-semibold text-white transition-colors hover:bg-primary-hover"
        >
          <Plus aria-hidden="true" className="h-5 w-5" />
          <span>Mulai Obrolan Baru</span>
        </Link>

        {isSearchEmpty && (
          <button
            type="button"
            onClick={onResetSearch}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-nc px-4 text-body font-semibold text-primary transition-colors hover:bg-canvas hover:underline"
          >
            Reset Pencarian
          </button>
        )}
      </div>
    </section>
  );
}
