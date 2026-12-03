import { Plus, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import type { PopularFaqTopic } from '../../types/chat.types';

const EMERGENCY_TOPIC_PATTERN = /darurat|igd|nyeri dada|tanda bahaya/i;

function isEmergencyTopic(topic: PopularFaqTopic): boolean {
  return EMERGENCY_TOPIC_PATTERN.test(topic.title) || EMERGENCY_TOPIC_PATTERN.test(topic.prompt);
}

export interface PopularFaqSectionProps {
  readonly popularTopics: readonly PopularFaqTopic[];
  readonly onSelectTopic: (selectedTopic: PopularFaqTopic) => void;
}

export function PopularFaqSection({
  popularTopics,
  onSelectTopic,
}: PopularFaqSectionProps): ReactNode {
  return (
    <section
      aria-labelledby="popular-faq-heading"
      className="flex flex-col rounded-nc border border-rule bg-sand"
    >
      <div className="flex flex-col gap-2 border-b border-rule px-6 py-4">
        <h2 id="popular-faq-heading" className="m-0 text-subhead font-bold text-ink">
          Topik &amp; FAQ Populer
        </h2>
        <p className="m-0 text-meta text-ink-muted">Ketuk topik untuk memulai obrolan baru</p>
      </div>

      {popularTopics.length === 0 ? (
        <div className="p-6 text-meta text-ink-muted">
          Belum ada topik populer yang tersedia saat ini.
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-rule p-0">
          {popularTopics.map((topic) => {
            const emergencyTopic = isEmergencyTopic(topic);

            return (
              <li key={topic.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTopic(topic);
                  }}
                  className="flex min-h-12 w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-sheet/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
                >
                  <span
                    className={`text-body font-semibold ${
                      emergencyTopic ? 'text-error-ink' : 'text-ink'
                    }`}
                  >
                    {topic.title}
                  </span>
                  {emergencyTopic ? (
                    <ShieldAlert
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-error-border"
                    />
                  ) : (
                    <Plus aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
