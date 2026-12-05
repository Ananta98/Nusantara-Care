import { Plus } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import type { ChatMessage, MessageFeedback, MessageId } from '../../types/chat.types';
import { formatClockTime } from '../../utils/dateFormat';
import { EmergencyAlertCard } from './EmergencyAlertCard';
import { FeedbackButtons } from './FeedbackButtons';
import { SourceCitationList } from './SourceCitationList';
import { TypingIndicator } from './TypingIndicator';

export interface MessageListProps {
  readonly messages: readonly ChatMessage[];
  readonly isTyping: boolean;
  readonly streamingMessageId?: MessageId | null;
  readonly updatingFeedbackMessageId: MessageId | null;
  readonly onSubmitFeedback: (messageId: MessageId, nextFeedback: MessageFeedback) => void;
}

function isSafeExternalUrl(rawHref: string | undefined): rawHref is string {
  if (rawHref === undefined) {
    return false;
  }
  const trimmedHref = rawHref.trim().toLowerCase();
  return trimmedHref.startsWith('https://') || trimmedHref.startsWith('http://');
}

const SAFE_MARKDOWN_COMPONENTS: Components = {
  p: ({ children }) => (
    <p className="m-0 whitespace-pre-wrap break-words text-body leading-relaxed text-ink">
      {children}
    </p>
  ),
  strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
  em: ({ children }) => <em className="italic text-ink">{children}</em>,
  ul: ({ children }) => <ul className="m-0 flex list-disc flex-col gap-2 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="m-0 flex list-decimal flex-col gap-2 pl-6">{children}</ol>,
  li: ({ children }) => (
    <li className="break-words text-body leading-relaxed text-ink">{children}</li>
  ),
  h1: ({ children }) => <p className="m-0 text-body font-bold text-ink">{children}</p>,
  h2: ({ children }) => <p className="m-0 text-body font-bold text-ink">{children}</p>,
  h3: ({ children }) => <p className="m-0 text-body font-semibold text-ink">{children}</p>,
  h4: ({ children }) => <p className="m-0 text-body font-semibold text-ink">{children}</p>,
  blockquote: ({ children }) => (
    <blockquote className="m-0 rounded-nc border-l-4 border-primary bg-sand/60 px-4 py-2 text-body text-ink">
      {children}
    </blockquote>
  ),
  code: ({ children }) => (
    <code className="rounded-nc bg-sand px-2 py-0.5 font-mono text-meta text-ink">
      {children}
    </code>
  ),
  hr: () => <hr className="my-2 border-t border-rule" />,
  a: ({ href, children }) => {
    if (!isSafeExternalUrl(href)) {
      return <span>{children}</span>;
    }
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
      >
        {children}
      </a>
    );
  },
};

export function MessageList({
  messages,
  isTyping,
  streamingMessageId = null,
  updatingFeedbackMessageId,
  onSubmitFeedback,
}: MessageListProps): ReactNode {
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);
  const lastMessageContent = messages[messages.length - 1]?.content ?? '';

  useEffect(() => {
    const anchorElement = bottomAnchorRef.current;
    if (anchorElement !== null && typeof anchorElement.scrollIntoView === 'function') {
      anchorElement.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, lastMessageContent, isTyping]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      {messages.map((chatMessage) => {
        const formattedTime = formatClockTime(chatMessage.created_at);

        if (chatMessage.sender === 'user') {
          return (
            <div key={chatMessage.id} className="flex flex-col items-end gap-2">
              <div className="max-w-[85%] rounded-nc bg-shell px-4 py-4 text-body leading-relaxed text-shell-ink shadow-sm sm:max-w-[75%]">
                <p className="m-0 whitespace-pre-wrap break-words">{chatMessage.content}</p>
              </div>
              <div className="flex items-center gap-2 px-1">
                <span className="text-meta font-medium text-ink-muted">Anda</span>
                <span aria-hidden="true" className="text-meta text-ink-muted">
                  ·
                </span>
                <span className="font-mono text-meta text-ink-muted">{formattedTime}</span>
              </div>
            </div>
          );
        }

        if (chatMessage.is_emergency) {
          return (
            <div key={chatMessage.id} className="flex max-w-full flex-col gap-2 sm:max-w-[85%]">
              <EmergencyAlertCard content={chatMessage.content} />
              <span className="px-1 font-mono text-meta text-ink-muted">{formattedTime}</span>
            </div>
          );
        }

        const isStreamingMessage =
          streamingMessageId !== null && chatMessage.id === streamingMessageId;

        return (
          <article
            key={chatMessage.id}
            className="flex max-w-full flex-col gap-4 rounded-nc border border-rule bg-sheet p-4 shadow-sm sm:max-w-[88%] lg:p-6"
          >
            <div className="flex items-center justify-between gap-2 border-b border-rule pb-2">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-nc bg-primary-tint text-primary-ink"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                </span>
                <span className="text-meta font-semibold text-primary-ink">Nusantara Care</span>
              </div>

              {isStreamingMessage ? (
                <span
                  className="inline-flex items-center gap-2 rounded-nc bg-primary-tint px-2 py-0.5 text-meta font-medium text-primary-ink"
                  aria-live="polite"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 animate-pulse rounded-full bg-primary"
                  />
                  <span>Menulis…</span>
                </span>
              ) : (
                <span className="font-mono text-meta text-ink-muted">{formattedTime}</span>
              )}
            </div>

            <div className="flex flex-col gap-4">
              <ReactMarkdown components={SAFE_MARKDOWN_COMPONENTS}>
                {chatMessage.content}
              </ReactMarkdown>
            </div>

            {!isStreamingMessage && (
              <>
                <SourceCitationList sources={chatMessage.sources} />

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
                  <div className="flex flex-col gap-2">
                    {chatMessage.feedback !== null && (
                      <p className="m-0 text-meta font-semibold text-primary-ink">
                        Terima kasih atas masukan Anda.
                      </p>
                    )}
                    <span className="text-meta text-ink-muted">
                      Apakah informasi ini membantu?
                    </span>
                  </div>

                  <FeedbackButtons
                    messageId={chatMessage.id}
                    currentFeedback={chatMessage.feedback}
                    isUpdating={updatingFeedbackMessageId === chatMessage.id}
                    onSubmitFeedback={onSubmitFeedback}
                  />
                </div>
              </>
            )}
          </article>
        );
      })}

      {isTyping && streamingMessageId === null && <TypingIndicator />}

      <div ref={bottomAnchorRef} aria-hidden="true" />
    </div>
  );
}
