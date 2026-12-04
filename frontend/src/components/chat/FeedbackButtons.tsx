import { ThumbsDown, ThumbsUp } from 'lucide-react';
import type { ReactNode } from 'react';
import type { MessageFeedback, MessageId } from '../../types/chat.types';

export interface FeedbackButtonsProps {
  readonly messageId: MessageId;
  readonly currentFeedback: MessageFeedback;
  readonly isUpdating: boolean;
  readonly onSubmitFeedback: (messageId: MessageId, nextFeedback: MessageFeedback) => void;
}

export function FeedbackButtons({
  messageId,
  currentFeedback,
  isUpdating,
  onSubmitFeedback,
}: FeedbackButtonsProps): ReactNode {
  const isUpSelected = currentFeedback === 'up';
  const isDownSelected = currentFeedback === 'down';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={isUpdating}
        aria-pressed={isUpSelected}
        onClick={() => {
          onSubmitFeedback(messageId, isUpSelected ? null : 'up');
        }}
        className={`inline-flex min-h-12 items-center gap-2 rounded-nc border px-4 text-meta font-semibold transition-colors disabled:opacity-50 ${
          isUpSelected
            ? 'border-primary bg-primary-tint text-primary-ink'
            : 'border-rule bg-canvas text-ink hover:border-rule-strong hover:bg-sand'
        }`}
      >
        <ThumbsUp aria-hidden="true" className="h-4 w-4" />
        <span>Membantu</span>
      </button>

      <button
        type="button"
        disabled={isUpdating}
        aria-pressed={isDownSelected}
        onClick={() => {
          onSubmitFeedback(messageId, isDownSelected ? null : 'down');
        }}
        className={`inline-flex min-h-12 items-center gap-2 rounded-nc border px-4 text-meta font-semibold transition-colors disabled:opacity-50 ${
          isDownSelected
            ? 'border-primary bg-primary-tint text-primary-ink'
            : 'border-rule bg-canvas text-ink hover:border-rule-strong hover:bg-sand'
        }`}
      >
        <ThumbsDown aria-hidden="true" className="h-4 w-4" />
        <span>Kurang Tepat</span>
      </button>
    </div>
  );
}
