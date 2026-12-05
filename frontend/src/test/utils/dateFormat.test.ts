import { describe, expect, it } from 'vitest';
import { chatSessionSummarySchema } from '../../types/chat.types';
import {
  formatClockTime,
  formatHistoryRowTime,
  formatRelativeSessionTime,
  groupSessionsByDate,
} from '../../utils/dateFormat';

describe('dateFormat utilities', () => {
  const referenceDate = new Date(2026, 11, 4, 18, 0, 0);

  it('memformat jam HH:mm dan waktu relatif (Hari ini, Kemarin, tanggal)', () => {
    const todayIso = new Date(2026, 11, 4, 14, 20, 0).toISOString();
    const yesterdayIso = new Date(2026, 11, 3, 19, 5, 0).toISOString();
    const earlierIso = new Date(2026, 10, 30, 9, 15, 0).toISOString();

    expect(formatClockTime(todayIso)).toBe('14:20');
    expect(formatRelativeSessionTime(todayIso, referenceDate)).toBe('Hari ini, 14:20');
    expect(formatRelativeSessionTime(yesterdayIso, referenceDate)).toBe('Kemarin, 19:05');
    expect(formatRelativeSessionTime(earlierIso, referenceDate)).toBe('30 Nov, 09:15');
    expect(formatHistoryRowTime(todayIso, referenceDate)).toBe('14:20');
    expect(formatHistoryRowTime(earlierIso, referenceDate)).toBe('30 Nov');
  });

  it('mengelompokkan sesi secara kronologis ke HARI INI, KEMARIN, dan SEBELUMNYA', () => {
    const sessions = [
      chatSessionSummarySchema.parse({
        id: '11111111-1111-4111-8111-111111111111',
        title: 'Sesi Hari Ini',
        last_message_preview: 'Preview 1',
        message_count: 2,
        created_at: new Date(2026, 11, 4, 10, 0, 0).toISOString(),
        updated_at: new Date(2026, 11, 4, 14, 20, 0).toISOString(),
      }),
      chatSessionSummarySchema.parse({
        id: '22222222-2222-4222-8222-222222222222',
        title: 'Sesi Kemarin',
        last_message_preview: 'Preview 2',
        message_count: 4,
        created_at: new Date(2026, 11, 3, 18, 0, 0).toISOString(),
        updated_at: new Date(2026, 11, 3, 19, 5, 0).toISOString(),
      }),
      chatSessionSummarySchema.parse({
        id: '33333333-3333-4333-8333-333333333333',
        title: 'Sesi Sebelumnya',
        last_message_preview: 'Preview 3',
        message_count: 6,
        created_at: new Date(2026, 10, 29, 8, 0, 0).toISOString(),
        updated_at: new Date(2026, 10, 30, 9, 15, 0).toISOString(),
      }),
    ];

    const grouped = groupSessionsByDate(sessions, referenceDate);
    expect(grouped).toHaveLength(3);
    expect(grouped[0]?.label).toBe('HARI INI');
    expect(grouped[1]?.label).toBe('KEMARIN');
    expect(grouped[2]?.label).toBe('SEBELUMNYA');
  });
});
