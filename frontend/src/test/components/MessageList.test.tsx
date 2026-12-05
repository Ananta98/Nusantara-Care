import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MessageList } from '../../components/chat/MessageList';
import { chatMessageSchema } from '../../types/chat.types';

describe('MessageList (Markdown & anti-XSS)', () => {
  afterEach(() => {
    cleanup();
  });

  it('merender format Markdown bold, italic, dan bullet list dengan aman tanpa mengeksekusi HTML/XSS', () => {
    const assistantMessage = chatMessageSchema.parse({
      id: '22222222-2222-4222-8222-222222222222',
      session_id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
      sender: 'assistant',
      content: [
        'Merasa stres dan *overthinking* adalah hal yang wajar.',
        '',
        '- **Istirahat cukup:** Tidur 7–8 jam per malam.',
        '- Coba [tautan berbahaya](javascript:alert(1)) dan <script>alert("xss")</script>',
      ].join('\n'),
      is_emergency: false,
      sources: [],
      feedback: null,
      created_at: '2026-12-05T10:20:00.000Z',
    });

    const { container } = render(
      <MessageList
        messages={[assistantMessage]}
        isTyping={false}
        updatingFeedbackMessageId={null}
        onSubmitFeedback={vi.fn()}
      />,
    );

    expect(screen.getByText('overthinking').tagName).toBe('EM');
    expect(screen.getByText('Istirahat cukup:').tagName).toBe('STRONG');
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('a[href^="javascript:"]')).toBeNull();
  });
});
