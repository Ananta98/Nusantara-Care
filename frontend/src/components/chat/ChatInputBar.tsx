import { Send, ShieldCheck } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { sendChatMessageSchema } from '../../schemas/chat.schema';

export interface ChatInputBarProps {
  readonly draftMessage: string;
  readonly onDraftMessageChange: (nextValue: string) => void;
  readonly onSendMessage: (validatedMessage: string) => Promise<void>;
  readonly isSubmitting: boolean;
  readonly isDisclaimerRequired: boolean;
  readonly isEmergencyLocked: boolean;
  readonly onUnlockEmergency: () => void;
}

export function ChatInputBar({
  draftMessage,
  onDraftMessageChange,
  onSendMessage,
  isSubmitting,
  isDisclaimerRequired,
  isEmergencyLocked,
  onUnlockEmergency,
}: ChatInputBarProps): ReactNode {
  const [validationError, setValidationError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isDisabled = isSubmitting || isDisclaimerRequired;

  useEffect(() => {
    const textareaElement = textareaRef.current;
    if (textareaElement === null) {
      return;
    }

    textareaElement.style.height = 'auto';
    textareaElement.style.height = `${textareaElement.scrollHeight}px`;
  }, [draftMessage]);

  const submitCurrentDraft = async (): Promise<void> => {
    if (isDisabled) {
      return;
    }

    const parsedInput = sendChatMessageSchema.safeParse({ message: draftMessage });
    if (!parsedInput.success) {
      const firstIssueMessage =
        parsedInput.error.issues[0]?.message ?? 'Pesan tidak boleh kosong';
      setValidationError(firstIssueMessage);
      return;
    }

    setValidationError(null);
    await onSendMessage(parsedInput.data.message);
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    void submitCurrentDraft();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submitCurrentDraft();
    }
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    if (validationError !== null) {
      setValidationError(null);
    }
    onDraftMessageChange(event.target.value);
  };

  if (isEmergencyLocked) {
    return (
      <div className="border-t border-rule bg-sand px-4 py-4 lg:px-6">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
          <p className="m-0 text-meta font-semibold text-error-ink">
            Prioritaskan pertolongan medis darurat sebelum melanjutkan obrolan.
          </p>
          <button
            type="button"
            onClick={onUnlockEmergency}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-nc border border-rule-strong bg-sheet px-6 text-body font-semibold text-ink transition-colors hover:bg-canvas sm:w-auto sm:self-start"
          >
            <ShieldCheck aria-hidden="true" className="h-5 w-5 text-primary" />
            <span>Saya Sudah Aman, Lanjutkan Obrolan</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-rule bg-sheet px-4 py-4 lg:px-6">
      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="mx-auto flex w-full max-w-4xl flex-col gap-2"
      >
        <label htmlFor="chat-message-input" className="sr-only">
          Tulis keluhan atau pertanyaan kesehatan Anda
        </label>

        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            id="chat-message-input"
            rows={1}
            value={draftMessage}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={isDisabled}
            maxLength={1000}
            aria-invalid={validationError !== null}
            aria-describedby={validationError !== null ? 'chat-input-error' : 'chat-input-hint'}
            placeholder={
              isDisclaimerRequired
                ? 'Setujui disclaimer medis terlebih dahulu...'
                : 'Tulis keluhan atau pertanyaan kesehatan Anda...'
            }
            className="min-h-12 flex-1 resize-none overflow-hidden rounded-nc border border-rule-strong bg-sheet px-4 py-2 text-body text-ink placeholder:text-ink-muted focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 disabled:bg-canvas disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={isDisabled}
            className="inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center gap-2 rounded-nc bg-primary px-6 text-body font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            <Send aria-hidden="true" className="h-5 w-5" />
            <span>Kirim</span>
          </button>
        </div>

        {validationError !== null ? (
          <p id="chat-input-error" role="alert" className="m-0 text-meta font-medium text-error-ink">
            {validationError}
          </p>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <p id="chat-input-hint" className="m-0 hidden text-meta text-ink-muted sm:block">
              Tekan Enter untuk kirim &bull; Shift + Enter untuk baris baru
            </p>
            <span className="ml-auto font-mono text-meta text-ink-muted">
              {draftMessage.trim().length}/1000
            </span>
          </div>
        )}
      </form>
    </div>
  );
}
