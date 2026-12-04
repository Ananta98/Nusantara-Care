import type { ChatSessionSummary } from '../types/chat.types';

const INDONESIAN_MONTHS: readonly string[] = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function padTwoDigits(numericValue: number): string {
  return String(numericValue).padStart(2, '0');
}

function isSameCalendarDay(firstDate: Date, secondDate: Date): boolean {
  return (
    firstDate.getFullYear() === secondDate.getFullYear() &&
    firstDate.getMonth() === secondDate.getMonth() &&
    firstDate.getDate() === secondDate.getDate()
  );
}

export function formatClockTime(isoTimestamp: string): string {
  const parsedDate = new Date(isoTimestamp);
  if (Number.isNaN(parsedDate.getTime())) {
    return isoTimestamp;
  }

  return `${padTwoDigits(parsedDate.getHours())}:${padTwoDigits(parsedDate.getMinutes())}`;
}

export function formatRelativeSessionTime(
  isoTimestamp: string,
  referenceDate: Date = new Date(),
): string {
  const parsedDate = new Date(isoTimestamp);
  if (Number.isNaN(parsedDate.getTime())) {
    return isoTimestamp;
  }

  const clockLabel = formatClockTime(isoTimestamp);

  if (isSameCalendarDay(parsedDate, referenceDate)) {
    return `Hari ini, ${clockLabel}`;
  }

  const yesterdayDate = new Date(referenceDate);
  yesterdayDate.setDate(referenceDate.getDate() - 1);

  if (isSameCalendarDay(parsedDate, yesterdayDate)) {
    return `Kemarin, ${clockLabel}`;
  }

  const monthName = INDONESIAN_MONTHS[parsedDate.getMonth()] ?? '';
  return `${parsedDate.getDate()} ${monthName}, ${clockLabel}`;
}

export function formatHistoryRowTime(
  isoTimestamp: string,
  referenceDate: Date = new Date(),
): string {
  const parsedDate = new Date(isoTimestamp);
  if (Number.isNaN(parsedDate.getTime())) {
    return isoTimestamp;
  }

  const clockLabel = formatClockTime(isoTimestamp);
  if (isSameCalendarDay(parsedDate, referenceDate)) {
    return clockLabel;
  }

  const yesterdayDate = new Date(referenceDate);
  yesterdayDate.setDate(referenceDate.getDate() - 1);

  if (isSameCalendarDay(parsedDate, yesterdayDate)) {
    return clockLabel;
  }

  const monthName = INDONESIAN_MONTHS[parsedDate.getMonth()] ?? '';
  return `${parsedDate.getDate()} ${monthName}`;
}

export type HistoryTimeGroupKey = 'today' | 'yesterday' | 'earlier';

export interface HistorySessionGroup {
  readonly key: HistoryTimeGroupKey;
  readonly label: 'HARI INI' | 'KEMARIN' | 'SEBELUMNYA';
  readonly sessions: readonly ChatSessionSummary[];
}

export function groupSessionsByDate(
  sessions: readonly ChatSessionSummary[],
  referenceDate: Date = new Date(),
): readonly HistorySessionGroup[] {
  const todaySessions: ChatSessionSummary[] = [];
  const yesterdaySessions: ChatSessionSummary[] = [];
  const earlierSessions: ChatSessionSummary[] = [];

  const yesterdayDate = new Date(referenceDate);
  yesterdayDate.setDate(referenceDate.getDate() - 1);

  for (const sessionSummary of sessions) {
    const parsedDate = new Date(sessionSummary.updated_at);
    if (Number.isNaN(parsedDate.getTime())) {
      earlierSessions.push(sessionSummary);
      continue;
    }

    if (isSameCalendarDay(parsedDate, referenceDate)) {
      todaySessions.push(sessionSummary);
    } else if (isSameCalendarDay(parsedDate, yesterdayDate)) {
      yesterdaySessions.push(sessionSummary);
    } else {
      earlierSessions.push(sessionSummary);
    }
  }

  const groupedSessions: HistorySessionGroup[] = [];
  if (todaySessions.length > 0) {
    groupedSessions.push({ key: 'today', label: 'HARI INI', sessions: todaySessions });
  }
  if (yesterdaySessions.length > 0) {
    groupedSessions.push({ key: 'yesterday', label: 'KEMARIN', sessions: yesterdaySessions });
  }
  if (earlierSessions.length > 0) {
    groupedSessions.push({ key: 'earlier', label: 'SEBELUMNYA', sessions: earlierSessions });
  }

  return groupedSessions;
}
