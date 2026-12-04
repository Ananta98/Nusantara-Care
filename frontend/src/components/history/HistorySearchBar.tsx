import { Search, X } from 'lucide-react';
import type { ChangeEvent, ReactNode } from 'react';

export interface HistorySearchBarProps {
  readonly searchQuery: string;
  readonly onSearchQueryChange: (nextQuery: string) => void;
}

export function HistorySearchBar({
  searchQuery,
  onSearchQueryChange,
}: HistorySearchBarProps): ReactNode {
  const handleInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onSearchQueryChange(event.target.value);
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="history-search-input" className="text-meta font-semibold text-ink">
        Cari riwayat obrolan
      </label>
      <div className="relative flex w-full max-w-xl items-center">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 h-5 w-5 text-ink-muted"
        />
        <input
          id="history-search-input"
          type="search"
          value={searchQuery}
          onChange={handleInputChange}
          placeholder="Cari topik atau keluhan sebelumnya..."
          className="min-h-12 w-full rounded-nc border border-rule-strong bg-sheet py-2 pr-14 pl-12 text-body text-ink placeholder:text-ink-muted focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25"
        />
        {searchQuery.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onSearchQueryChange('');
            }}
            aria-label="Hapus kata kunci pencarian"
            className="absolute right-0 inline-flex h-12 w-12 items-center justify-center rounded-nc text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
