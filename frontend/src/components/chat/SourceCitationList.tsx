import { ArrowUpRight, FileText } from 'lucide-react';
import type { ReactNode } from 'react';
import type { SourceCitation } from '../../types/chat.types';

const SAFE_HTTP_URL_PATTERN = /^https?:\/\//i;

function isSafeExternalUrl(rawUrl: string | undefined): rawUrl is string {
  return typeof rawUrl === 'string' && SAFE_HTTP_URL_PATTERN.test(rawUrl.trim());
}

export interface SourceCitationListProps {
  readonly sources: readonly SourceCitation[];
}

export function SourceCitationList({ sources }: SourceCitationListProps): ReactNode {
  if (sources.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 flex flex-col gap-2 rounded-nc bg-sand p-4">
      <p className="m-0 text-meta font-semibold text-ink">Rujukan Sumber Dokumen:</p>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {sources.map((citation, index) => {
          const citationNumber = index + 1;
          const labelText = `${citation.source} — ${citation.title}`;

          if (isSafeExternalUrl(citation.url)) {
            return (
              <li key={`${citation.source}-${citation.title}-${citationNumber}`}>
                <a
                  href={citation.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-between gap-2 rounded-nc border border-rule bg-sheet px-4 py-2 text-meta font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                    <span className="font-mono text-primary">[{citationNumber}]</span>
                    <span className="truncate">{labelText}</span>
                  </span>
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                </a>
              </li>
            );
          }

          return (
            <li
              key={`${citation.source}-${citation.title}-${citationNumber}`}
              className="flex min-h-12 items-center gap-2 rounded-nc border border-rule bg-sheet px-4 py-2 text-meta font-semibold text-ink"
            >
              <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
              <span className="font-mono text-primary">[{citationNumber}]</span>
              <span className="min-w-0 flex-1">{labelText}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
