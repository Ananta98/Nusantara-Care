import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { createUserSupabaseClient } from '../config/supabase.js';
import {
  messageFeedbackSchema,
  messageIdSchema,
  messageSenderSchema,
  sessionIdSchema,
  type ChatMessageDto,
  type ChatSessionSummaryDto,
  type SessionId,
  type SessionMessagesDto,
  type SourceCitationDto,
  type UserId,
} from '../types/api.types.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';

const SESSION_SELECT_COLUMNS = 'id, title, created_at, updated_at';
const MESSAGE_PREVIEW_SELECT_COLUMNS = 'session_id, content, created_at';
const MESSAGE_DETAIL_SELECT_COLUMNS =
  'id, session_id, role, content, is_emergency, sources, feedback, created_at';

const MAX_PREVIEW_LENGTH = 120;

const sessionRowSchema = z.object({
  id: sessionIdSchema,
  title: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

type SessionRow = z.infer<typeof sessionRowSchema>;

const messagePreviewRowSchema = z.object({
  session_id: sessionIdSchema,
  content: z.string(),
  created_at: z.string(),
});

const rawSourceCitationSchema = z.object({
  title: z.string(),
  source: z.string().optional(),
  reference: z.string().optional(),
  url: z.string().optional(),
});

const messageDetailRowSchema = z.object({
  id: messageIdSchema,
  session_id: sessionIdSchema,
  role: messageSenderSchema,
  content: z.string(),
  is_emergency: z.boolean(),
  sources: z.array(rawSourceCitationSchema).default([]),
  feedback: messageFeedbackSchema,
  created_at: z.string(),
});

export interface SessionServiceDependencies {
  readonly createUserClient: (accessToken: string) => SupabaseClient;
}

const defaultDependencies: SessionServiceDependencies = {
  createUserClient: createUserSupabaseClient,
};

function escapeIlikePattern(rawKeyword: string): string {
  return rawKeyword.replace(/[\\%_]/g, (matchedChar) => `\\${matchedChar}`);
}

function formatMessagePreview(rawContent: string): string {
  const normalizedContent = rawContent.replace(/\s+/g, ' ').trim();
  if (normalizedContent.length <= MAX_PREVIEW_LENGTH) {
    return normalizedContent;
  }
  return `${normalizedContent.slice(0, MAX_PREVIEW_LENGTH - 1).trimEnd()}…`;
}

function normalizeSourceCitation(
  rawCitation: z.infer<typeof rawSourceCitationSchema>,
): SourceCitationDto {
  const sourceLabel = rawCitation.source ?? rawCitation.reference ?? 'Referensi Kesehatan';
  if (rawCitation.url !== undefined && rawCitation.url.trim().length > 0) {
    return {
      title: rawCitation.title,
      source: sourceLabel,
      url: rawCitation.url,
    };
  }
  return {
    title: rawCitation.title,
    source: sourceLabel,
  };
}

export async function enrichSessionRowsWithStats(params: {
  readonly userClient: SupabaseClient;
  readonly userId: UserId;
  readonly sessionRows: readonly SessionRow[];
}): Promise<readonly ChatSessionSummaryDto[]> {
  if (params.sessionRows.length === 0) {
    return [];
  }

  const sessionIds = params.sessionRows.map((sessionRow) => sessionRow.id);
  const { data: rawMessageRows, error: messageError } = await params.userClient
    .from('chat_messages')
    .select(MESSAGE_PREVIEW_SELECT_COLUMNS)
    .eq('user_id', params.userId)
    .in('session_id', sessionIds)
    .order('created_at', { ascending: false });

  if (messageError !== null) {
    logger.error('Gagal mengambil ringkasan pesan sesi dari database', {
      userId: params.userId,
      dbErrorCode: messageError.code,
      dbErrorMessage: messageError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat memuat ringkasan sesi konsultasi',
    });
  }

  const parsedMessages = z.array(messagePreviewRowSchema).safeParse(rawMessageRows ?? []);
  if (!parsedMessages.success) {
    logger.error('Format data ringkasan pesan sesi tidak sesuai', {
      userId: params.userId,
      issueCount: parsedMessages.error.issues.length,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat membaca ringkasan sesi konsultasi',
    });
  }

  const statsBySessionId = new Map<
    SessionId,
    { count: number; lastPreview: string | null }
  >();

  for (const messageRow of parsedMessages.data) {
    const existingStats = statsBySessionId.get(messageRow.session_id);
    if (existingStats === undefined) {
      statsBySessionId.set(messageRow.session_id, {
        count: 1,
        lastPreview: formatMessagePreview(messageRow.content),
      });
    } else {
      existingStats.count += 1;
    }
  }

  return params.sessionRows.map((sessionRow) => {
    const sessionStats = statsBySessionId.get(sessionRow.id);
    return {
      id: sessionRow.id,
      title: sessionRow.title,
      last_message_preview: sessionStats?.lastPreview ?? null,
      message_count: sessionStats?.count ?? 0,
      created_at: sessionRow.created_at,
      updated_at: sessionRow.updated_at,
    };
  });
}

export async function listUserSessions(
  params: {
    readonly userId: UserId;
    readonly accessToken: string;
    readonly searchQuery?: string;
  },
  dependencies: SessionServiceDependencies = defaultDependencies,
): Promise<readonly ChatSessionSummaryDto[]> {
  const userClient = dependencies.createUserClient(params.accessToken);
  const trimmedKeyword = params.searchQuery?.trim();

  let sessionsQuery = userClient
    .from('chat_sessions')
    .select(SESSION_SELECT_COLUMNS)
    .eq('user_id', params.userId)
    .order('updated_at', { ascending: false });

  if (trimmedKeyword !== undefined && trimmedKeyword.length > 0) {
    const escapedKeyword = escapeIlikePattern(trimmedKeyword);
    sessionsQuery = sessionsQuery.ilike('title', `%${escapedKeyword}%`);
  }

  const { data: rawSessions, error: sessionsError } = await sessionsQuery;

  if (sessionsError !== null) {
    logger.error('Gagal mengambil daftar sesi konsultasi', {
      userId: params.userId,
      dbErrorCode: sessionsError.code,
      dbErrorMessage: sessionsError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat memuat riwayat konsultasi',
    });
  }

  const parsedSessions = z.array(sessionRowSchema).safeParse(rawSessions ?? []);
  if (!parsedSessions.success) {
    logger.error('Format data daftar sesi konsultasi tidak sesuai', {
      userId: params.userId,
      issueCount: parsedSessions.error.issues.length,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat membaca riwayat konsultasi',
    });
  }

  return enrichSessionRowsWithStats({
    userClient,
    userId: params.userId,
    sessionRows: parsedSessions.data,
  });
}

export async function getUserSessionMessages(
  params: {
    readonly userId: UserId;
    readonly accessToken: string;
    readonly sessionId: SessionId;
  },
  dependencies: SessionServiceDependencies = defaultDependencies,
): Promise<SessionMessagesDto> {
  const userClient = dependencies.createUserClient(params.accessToken);

  const { data: rawSession, error: sessionError } = await userClient
    .from('chat_sessions')
    .select(SESSION_SELECT_COLUMNS)
    .eq('id', params.sessionId)
    .eq('user_id', params.userId)
    .maybeSingle();

  if (sessionError !== null) {
    logger.error('Gagal mengambil detail sesi konsultasi', {
      userId: params.userId,
      sessionId: params.sessionId,
      dbErrorCode: sessionError.code,
      dbErrorMessage: sessionError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat memuat sesi konsultasi',
    });
  }

  if (rawSession === null) {
    throw new AppError({
      statusCode: 404,
      message: 'Sesi konsultasi tidak ditemukan',
    });
  }

  const parsedSession = sessionRowSchema.safeParse(rawSession);
  if (!parsedSession.success) {
    logger.error('Format data sesi konsultasi tidak sesuai', {
      userId: params.userId,
      sessionId: params.sessionId,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat membaca sesi konsultasi',
    });
  }

  const { data: rawMessages, error: messagesError } = await userClient
    .from('chat_messages')
    .select(MESSAGE_DETAIL_SELECT_COLUMNS)
    .eq('session_id', params.sessionId)
    .eq('user_id', params.userId)
    .order('created_at', { ascending: true });

  if (messagesError !== null) {
    logger.error('Gagal mengambil daftar pesan sesi konsultasi', {
      userId: params.userId,
      sessionId: params.sessionId,
      dbErrorCode: messagesError.code,
      dbErrorMessage: messagesError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat memuat riwayat pesan',
    });
  }

  const parsedMessages = z.array(messageDetailRowSchema).safeParse(rawMessages ?? []);
  if (!parsedMessages.success) {
    logger.error('Format data pesan konsultasi tidak sesuai', {
      userId: params.userId,
      sessionId: params.sessionId,
      issueCount: parsedMessages.error.issues.length,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat membaca riwayat pesan',
    });
  }

  const mappedMessages: ChatMessageDto[] = parsedMessages.data.map((messageRow) => ({
    id: messageRow.id,
    session_id: messageRow.session_id,
    sender: messageRow.role,
    content: messageRow.content,
    is_emergency: messageRow.is_emergency,
    sources: messageRow.sources.map(normalizeSourceCitation),
    feedback: messageRow.feedback,
    created_at: messageRow.created_at,
  }));

  const latestMessage = mappedMessages[mappedMessages.length - 1];
  const sessionSummary: ChatSessionSummaryDto = {
    id: parsedSession.data.id,
    title: parsedSession.data.title,
    last_message_preview:
      latestMessage !== undefined ? formatMessagePreview(latestMessage.content) : null,
    message_count: mappedMessages.length,
    created_at: parsedSession.data.created_at,
    updated_at: parsedSession.data.updated_at,
  };

  return {
    session: sessionSummary,
    messages: mappedMessages,
  };
}

export async function deleteUserSession(
  params: {
    readonly userId: UserId;
    readonly accessToken: string;
    readonly sessionId: SessionId;
  },
  dependencies: SessionServiceDependencies = defaultDependencies,
): Promise<{ readonly id: SessionId }> {
  const userClient = dependencies.createUserClient(params.accessToken);

  const { data: deletedRow, error: deleteError } = await userClient
    .from('chat_sessions')
    .delete()
    .eq('id', params.sessionId)
    .eq('user_id', params.userId)
    .select('id')
    .maybeSingle();

  if (deleteError !== null) {
    logger.error('Gagal menghapus sesi konsultasi', {
      userId: params.userId,
      sessionId: params.sessionId,
      dbErrorCode: deleteError.code,
      dbErrorMessage: deleteError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat menghapus sesi konsultasi',
    });
  }

  if (deletedRow === null) {
    throw new AppError({
      statusCode: 404,
      message: 'Sesi konsultasi tidak ditemukan',
    });
  }

  return { id: params.sessionId };
}
