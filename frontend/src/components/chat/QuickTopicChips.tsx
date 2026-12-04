import { Plus, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

export interface QuickTopicItem {
  readonly id: string;
  readonly label: string;
  readonly prompt: string;
}

const DEFAULT_QUICK_TOPICS: readonly QuickTopicItem[] = [
  {
    id: 'demam-ringan',
    label: 'Langkah awal meredakan demam ringan di rumah',
    prompt: 'Suhu badan saya 38°C sejak semalam. Langkah awal apa yang aman dilakukan di rumah?',
  },
  {
    id: 'batuk-dokter',
    label: 'Kapan batuk perlu diperiksa ke dokter?',
    prompt: 'Kapan batuk yang tidak kunjung sembuh perlu segera diperiksa ke dokter?',
  },
  {
    id: 'maag-ringan',
    label: 'Cara mengatasi sakit maag ringan setelah makan',
    prompt: 'Bagaimana cara aman meredakan sakit maag ringan setelah makan?',
  },
  {
    id: 'hidrasi-diare',
    label: 'Cara menjaga hidrasi saat diare ringan',
    prompt: 'Bagaimana cara menjaga hidrasi tubuh saat mengalami diare ringan di rumah?',
  },
];

export interface QuickTopicChipsProps {
  readonly disabled: boolean;
  readonly onSelectPrompt: (promptText: string) => void;
}

export function QuickTopicChips({ disabled, onSelectPrompt }: QuickTopicChipsProps): ReactNode {
  return (
    <section
      aria-labelledby="quick-topics-heading"
      className="mx-auto flex w-full max-w-2xl flex-col gap-6 rounded-nc border border-rule bg-sheet p-6"
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary">
          <Sparkles aria-hidden="true" className="h-5 w-5" />
          <h2 id="quick-topics-heading" className="m-0 text-subhead font-bold text-ink">
            Mulai Konsultasi Informasi Kesehatan
          </h2>
        </div>
        <p className="m-0 text-body text-ink-muted">
          Tulis keluhan Anda di kolom bawah, atau pilih salah satu topik awal berikut:
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {DEFAULT_QUICK_TOPICS.map((topicItem) => (
          <button
            key={topicItem.id}
            type="button"
            disabled={disabled}
            onClick={() => {
              onSelectPrompt(topicItem.prompt);
            }}
            className="flex min-h-12 items-center justify-between gap-2 rounded-nc border border-rule bg-canvas px-4 py-2 text-left text-meta font-semibold text-ink transition-colors hover:border-primary hover:bg-primary-tint hover:text-primary-ink disabled:opacity-50"
          >
            <span>{topicItem.label}</span>
            <Plus aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
          </button>
        ))}
      </div>
    </section>
  );
}
