import { useEffect, useRef, type ReactNode } from 'react';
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

function renderSafeMessageContent(rawContent: string): ReactNode {
  const rawLines = rawContent.split('\n');
  const renderedBlocks: ReactNode[] = [];
  let pendingBulletItems: string[] = [];

  const flushBulletItems = (keySuffix: number): void => {
    if (pendingBulletItems.length === 0) {
      return;
    }

    const itemsToRender = [...pendingBulletItems];
    pendingBulletItems = [];
    renderedBlocks.push(
      <ul key={`list-${keySuffix}`} className="m-0 flex flex-col gap-2 pl-6">
        {itemsToRender.map((bulletText, bulletIndex) => (
          <li key={bulletIndex} className="text-body text-ink">
            {bulletText}
          </li>
        ))}
      </ul>,
    );
  };

  rawLines.forEach((rawLine, lineIndex) => {
    const trimmedLine = rawLine.trim();
    if (trimmedLine.length === 0) {
      flushBulletItems(lineIndex);
      return;
    }

    const bulletMatch = /^[-*•]\s+(.*)$/.exec(trimmedLine);
    if (bulletMatch !== null) {
      pendingBulletItems.push(bulletMatch[1] ?? '');
      return;
    }

    flushBulletItems(lineIndex);
    renderedBlocks.push(
      <p key={`p-${lineIndex}`} className="m-0 whitespace-pre-wrap text-body text-ink">
        {trimmedLine}
      </p>,
    );
  });

  flushBulletItems(rawLines.length);

  return <div className="flex flex-col gap-2">{renderedBlocks}</div>;
}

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
              <div className="max-w-[85%] rounded-nc bg-shell px-4 py-4 text-body text-shell-ink sm:max-w-[75%]">
                <p className="m-0 whitespace-pre-wrap">{chatMessage.content}</p>
              </div>
              <span className="font-mono text-meta text-ink-muted">{formattedTime}</span>
            </div>
          );
        }

        if (chatMessage.is_emergency) {
          return (
            <div key={chatMessage.id} className="flex max-w-full flex-col gap-2 sm:max-w-[85%]">
              <EmergencyAlertCard content={chatMessage.content} />
              <span className="font-mono text-meta text-ink-muted">{formattedTime}</span>
            </div>
          );
        }

        const isStreamingMessage = streamingMessageId !== null && chatMessage.id === streamingMessageId;

        return (
          <article
            key={chatMessage.id}
            className="flex max-w-full flex-col gap-4 rounded-nc border border-rule bg-sheet p-4 sm:max-w-[85%] lg:p-6"
          >
            {renderSafeMessageContent(chatMessage.content)}

            {isStreamingMessage ? (
              <p className="m-0 text-meta text-ink-muted" aria-live="polite">
                Menulis jawaban…
              </p>
            ) : (
              <>
                <SourceCitationList sources={chatMessage.sources} />

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
                  <div className="flex flex-col gap-2">
                    {chatMessage.feedback !== null && (
                      <p className="m-0 text-meta font-semibold text-primary-ink">
                        Terima kasih atas masukan Anda.
                      </p>
                    )}
                    <span className="font-mono text-meta text-ink-muted">{formattedTime}</span>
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
