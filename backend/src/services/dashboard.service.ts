import { z } from 'zod';
import { createUserSupabaseClient } from '../config/supabase.js';
import {
  sessionIdSchema,
  type DashboardSummaryDto,
  type PopularFaqTopicDto,
  type UserId,
} from '../types/api.types.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';
import {
  enrichSessionRowsWithStats,
  type SessionServiceDependencies,
} from './session.service.js';

const RECENT_SESSIONS_LIMIT = 4;
const SESSION_SELECT_COLUMNS = 'id, title, created_at, updated_at';

const recentSessionRowSchema = z.object({
  id: sessionIdSchema,
  title: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const POPULAR_FAQ_TOPICS: readonly PopularFaqTopicDto[] = [
  {
    id: 'faq-demam',
    title: 'Perawatan Awal Demam Ringan',
    prompt: 'Saya mengalami demam ringan sejak tadi malam. Apa langkah perawatan awal yang aman di rumah?',
  },
  {
    id: 'faq-maag',
    title: 'Keluhan Asam Lambung & Maag',
    prompt: 'Perut saya terasa perih dan kembung seperti maag. Pola makan apa yang sebaiknya saya jaga?',
  },
  {
    id: 'faq-batuk-pilek',
    title: 'Batuk & Pilek Saat Cuaca Berubah',
    prompt: 'Saya batuk dan pilek ringan selama 2 hari. Kapan saya perlu memeriksakan diri ke dokter?',
  },
  {
    id: 'faq-tidur-stres',
    title: 'Susah Tidur & Kelelahan Kerja',
    prompt: 'Belakangan ini saya sulit tidur nyenyak dan mudah lelah. Kebiasaan sehat apa yang bisa membantu?',
  },
];

const defaultDependencies: SessionServiceDependencies = {
  createUserClient: createUserSupabaseClient,
};

export async function getDashboardSummary(
  params: {
    readonly userId: UserId;
    readonly accessToken: string;
  },
  dependencies: SessionServiceDependencies = defaultDependencies,
): Promise<DashboardSummaryDto> {
  const userClient = dependencies.createUserClient(params.accessToken);

  const {
    data: rawRecentSessions,
    count: totalSessionsCount,
    error: sessionsError,
  } = await userClient
    .from('chat_sessions')
    .select(SESSION_SELECT_COLUMNS, { count: 'exact' })
    .eq('user_id', params.userId)
    .order('updated_at', { ascending: false })
    .limit(RECENT_SESSIONS_LIMIT);

  if (sessionsError !== null) {
    logger.error('Gagal mengambil ringkasan dashboard dari database', {
      userId: params.userId,
      dbErrorCode: sessionsError.code,
      dbErrorMessage: sessionsError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat memuat ringkasan dashboard',
    });
  }

  const parsedRecentSessions = z
    .array(recentSessionRowSchema)
    .safeParse(rawRecentSessions ?? []);

  if (!parsedRecentSessions.success) {
    logger.error('Format data sesi terbaru dashboard tidak sesuai', {
      userId: params.userId,
      issueCount: parsedRecentSessions.error.issues.length,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat membaca ringkasan dashboard',
    });
  }

  const enrichedRecentSessions = await enrichSessionRowsWithStats({
    userClient,
    userId: params.userId,
    sessionRows: parsedRecentSessions.data,
  });

  return {
    total_sessions: totalSessionsCount ?? enrichedRecentSessions.length,
    recent_sessions: enrichedRecentSessions,
    popular_topics: POPULAR_FAQ_TOPICS,
  };
}
