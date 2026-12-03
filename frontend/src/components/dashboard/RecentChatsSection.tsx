import { ArrowRight, MessageSquareText } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ChatSessionSummary } from '../../types/chat.types';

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

function formatSessionTimestamp(isoTimestamp: string): string {
  const parsedDate = new Date(isoTimestamp);
  if (Number.isNaN(parsedDate.getTime())) {
    return isoTimestamp;
  }

  const timeLabel = `${padTwoDigits(parsedDate.getHours())}:${padTwoDigits(parsedDate.getMinutes())}`;
  const nowDate = new Date();

  const isSameDay =
    parsedDate.getFullYear() === nowDate.getFullYear() &&
    parsedDate.getMonth() === nowDate.getMonth() &&
    parsedDate.getDate() === nowDate.getDate();

  if (isSameDay) {
    return `Hari ini, ${timeLabel}`;
  }

  const yesterdayDate = new Date(nowDate);
  yesterdayDate.setDate(nowDate.getDate() - 1);

  const isYesterday =
    parsedDate.getFullYear() === yesterdayDate.getFullYear() &&
    parsedDate.getMonth() === yesterdayDate.getMonth() &&
    parsedDate.getDate() === yesterdayDate.getDate();

  if (isYesterday) {
    return `Kemarin, ${timeLabel}`;
  }

  const monthName = INDONESIAN_MONTHS[parsedDate.getMonth()] ?? '';
  return `${parsedDate.getDate()} ${monthName}, ${timeLabel}`;
}

export interface RecentChatsSectionProps {
  readonly recentSessions: readonly ChatSessionSummary[];
  readonly totalSessions: number;
}

export function RecentChatsSection({
  recentSessions,
  totalSessions,
}: RecentChatsSectionProps): ReactNode {
  return (
    <section
      aria-labelledby="recent-chats-heading"
      className="flex flex-col rounded-nc border border-rule bg-sheet"
    >
      <div className="flex items-center justify-between gap-4 border-b border-rule px-6 py-4">
        <div className="flex items-center gap-2">
          <h2 id="recent-chats-heading" className="m-0 text-subhead font-bold text-ink">
            Obrolan Terakhir
          </h2>
          {totalSessions > 0 && (
            <span className="rounded-nc bg-sand px-2 font-mono text-meta font-semibold text-ink">
              {totalSessions}
            </span>
          )}
        </div>

        <Link
          to="/history"
          className="inline-flex min-h-12 items-center rounded-nc px-2 text-meta font-semibold text-primary hover:underline"
        >
          Lihat Semua
        </Link>
      </div>

      {recentSessions.length === 0 ? (
        <div className="flex flex-col items-start gap-4 p-6">
          <span
            aria-hidden="true"
            className="inline-flex h-12 w-12 items-center justify-center rounded-nc bg-primary-tint text-primary"
          >
            <MessageSquareText className="h-6 w-6" />
          </span>
          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-body font-semibold text-ink">Belum ada riwayat obrolan</h3>
            <p className="m-0 text-meta text-ink-muted">
              Mulai obrolan baru atau pilih topik populer di samping untuk menanyakan keluhan
              kesehatan Anda.
            </p>
          </div>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-rule p-0">
          {recentSessions.map((sessionSummary) => (
            <li key={sessionSummary.id}>
              <Link
                to={`/chat/${sessionSummary.id}`}
                className="flex min-h-12 items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-canvas/60"
              >
                <div className="flex min-w-0 flex-col gap-2">
                  <h3 className="m-0 truncate text-body font-semibold text-ink">
                    {sessionSummary.title}
                  </h3>
                  {sessionSummary.last_message_preview && (
                    <p className="m-0 line-clamp-2 text-meta text-ink-muted">
                      {sessionSummary.last_message_preview}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2 text-meta">
                    <span className="font-mono font-semibold text-ink">
                      {formatSessionTimestamp(sessionSummary.updated_at)}
                    </span>
                    <span aria-hidden="true" className="text-ink-muted">
                      &bull;
                    </span>
                    <span className="text-ink-muted">{sessionSummary.message_count} pesan</span>
                  </div>
                </div>

                <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
