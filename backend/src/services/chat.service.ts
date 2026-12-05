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
  type MessageFeedback,
  type MessageId,
  type SessionId,
  type SourceCitationDto,
  type UserId,
} from '../types/api.types.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';
import { detectEmergencyRedFlags } from './ai/emergencyDetector.js';
import {
  defaultGeminiLlmClient,
  MAX_CONTEXT_MESSAGES,
  type ConversationTurn,
  type LlmClient,
} from './ai/llmClient.js';
import { deriveHealthSources, MEDICAL_SYSTEM_PROMPT } from './ai/medicalPrompt.js';

const SESSION_SELECT_COLUMNS = 'id, title, created_at, updated_at';
const MESSAGE_SELECT_COLUMNS =
  'id, session_id, role, content, is_emergency, sources, feedback, created_at';
const MAX_SESSION_TITLE_LENGTH = 50;
const MAX_PREVIEW_LENGTH = 120;

const sessionRowSchema = z.object({
  id: sessionIdSchema,
  title: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

const rawSourceCitationSchema = z.object({
  title: z.string(),
  source: z.string().optional(),
  reference: z.string().optional(),
  url: z.string().optional(),
});

const messageRowSchema = z.object({
  id: messageIdSchema,
  session_id: sessionIdSchema,
  role: messageSenderSchema,
  content: z.string(),
  is_emergency: z.boolean(),
  sources: z.array(rawSourceCitationSchema).default([]),
  feedback: messageFeedbackSchema,
  created_at: z.string(),
});

const contextMessageRowSchema = z.object({
  role: messageSenderSchema,
  content: z.string(),
});

export interface SendMessageResultDto {
  readonly session: ChatSessionSummaryDto;
  readonly user_message: ChatMessageDto;
  readonly assistant_message: ChatMessageDto;
}

export interface ChatSessionReadyEvent {
  readonly session: ChatSessionSummaryDto;
  readonly user_message: ChatMessageDto;
}

export interface ChatServiceDependencies {
  readonly createUserClient: (accessToken: string) => SupabaseClient;
  readonly llmClient: LlmClient;
}

const defaultDependencies: ChatServiceDependencies = {
  createUserClient: createUserSupabaseClient,
  llmClient: defaultGeminiLlmClient,
};

function buildSessionTitle(rawMessage: string): string {
  const normalizedMessage = rawMessage.replace(/\s+/g, ' ').trim();
  if (normalizedMessage.length <= MAX_SESSION_TITLE_LENGTH) {
    return normalizedMessage;
  }
  return normalizedMessage.slice(0, MAX_SESSION_TITLE_LENGTH).trimEnd();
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

function mapMessageRowToDto(rawRow: z.infer<typeof messageRowSchema>): ChatMessageDto {
  return {
    id: rawRow.id,
    session_id: rawRow.session_id,
    sender: rawRow.role,
    content: rawRow.content,
    is_emergency: rawRow.is_emergency,
    sources: rawRow.sources.map(normalizeSourceCitation),
    feedback: rawRow.feedback,
    created_at: rawRow.created_at,
  };
}

export async function sendUserChatMessage(
  params: {
    readonly userId: UserId;
    readonly accessToken: string;
    readonly disclaimerAcceptedAt: string | null;
    readonly sessionId?: SessionId;
    readonly message: string;
    readonly onSessionReady?: (readyEvent: ChatSessionReadyEvent) => void;
    readonly onChunk?: (chunkText: string) => void;
  },
  dependencies: ChatServiceDependencies = defaultDependencies,
): Promise<SendMessageResultDto> {
  if (params.disclaimerAcceptedAt === null) {
    throw new AppError({
      statusCode: 403,
      message: 'Harap setujui disclaimer medis terlebih dahulu',
    });
  }

  const userClient = dependencies.createUserClient(params.accessToken);
  let activeSessionRow: z.infer<typeof sessionRowSchema>;
  let existingMessageCount = 0;

  if (params.sessionId === undefined) {
    const newSessionTitle = buildSessionTitle(params.message);
    const { data: createdSession, error: createSessionError } = await userClient
      .from('chat_sessions')
      .insert({
        user_id: params.userId,
        title: newSessionTitle,
      })
      .select(SESSION_SELECT_COLUMNS)
      .single();

    if (createSessionError !== null || createdSession === null) {
      logger.error('Gagal membuat sesi konsultasi baru', {
        userId: params.userId,
        dbErrorCode: createSessionError?.code,
        dbErrorMessage: createSessionError?.message,
      });
      throw new AppError({
        statusCode: 500,
        message: 'Terjadi kesalahan saat membuat sesi konsultasi baru',
      });
    }

    const parsedCreatedSession = sessionRowSchema.safeParse(createdSession);
    if (!parsedCreatedSession.success) {
      logger.error('Format data sesi baru tidak sesuai', { userId: params.userId });
      throw new AppError({
        statusCode: 500,
        message: 'Terjadi kesalahan saat membaca sesi konsultasi baru',
      });
    }

    activeSessionRow = parsedCreatedSession.data;
  } else {
    const { data: existingSession, error: findSessionError } = await userClient
      .from('chat_sessions')
      .select(SESSION_SELECT_COLUMNS)
      .eq('id', params.sessionId)
      .eq('user_id', params.userId)
      .maybeSingle();

    if (findSessionError !== null) {
      logger.error('Gagal memverifikasi kepemilikan sesi konsultasi', {
        userId: params.userId,
        sessionId: params.sessionId,
        dbErrorCode: findSessionError.code,
        dbErrorMessage: findSessionError.message,
      });
      throw new AppError({
        statusCode: 500,
        message: 'Terjadi kesalahan saat memverifikasi sesi konsultasi',
      });
    }

    if (existingSession === null) {
      throw new AppError({
        statusCode: 404,
        message: 'Sesi konsultasi tidak ditemukan',
      });
    }

    const parsedExistingSession = sessionRowSchema.safeParse(existingSession);
    if (!parsedExistingSession.success) {
      logger.error('Format data sesi konsultasi tidak sesuai', {
        userId: params.userId,
        sessionId: params.sessionId,
      });
      throw new AppError({
        statusCode: 500,
        message: 'Terjadi kesalahan saat membaca sesi konsultasi',
      });
    }

    activeSessionRow = parsedExistingSession.data;
  }

  // Ambil konteks pesan sebelumnya (maks 10 pesan terakhir) sebelum menyimpan pesan baru
  const { data: rawPriorMessages, error: priorMessagesError } = await userClient
    .from('chat_messages')
    .select('role, content')
    .eq('session_id', activeSessionRow.id)
    .eq('user_id', params.userId)
    .order('created_at', { ascending: false })
    .limit(MAX_CONTEXT_MESSAGES - 1);

  if (priorMessagesError !== null) {
    logger.error('Gagal mengambil konteks pesan sebelumnya', {
      userId: params.userId,
      sessionId: activeSessionRow.id,
      dbErrorCode: priorMessagesError.code,
      dbErrorMessage: priorMessagesError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat menyiapkan konteks percakapan',
    });
  }

  const parsedPriorMessages = z.array(contextMessageRowSchema).safeParse(rawPriorMessages ?? []);
  if (!parsedPriorMessages.success) {
    logger.error('Format konteks pesan sebelumnya tidak sesuai', {
      userId: params.userId,
      sessionId: activeSessionRow.id,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat membaca konteks percakapan',
    });
  }

  existingMessageCount = parsedPriorMessages.data.length;
  const conversationHistory: ConversationTurn[] = [
    ...parsedPriorMessages.data.toReversed().map(
      (priorRow): ConversationTurn => ({
        role: priorRow.role === 'assistant' ? 'model' : 'user',
        text: priorRow.content,
      }),
    ),
    {
      role: 'user',
      text: params.message,
    },
  ];

  // Simpan pesan user ke database
  const { data: insertedUserMessage, error: insertUserMessageError } = await userClient
    .from('chat_messages')
    .insert({
      session_id: activeSessionRow.id,
      user_id: params.userId,
      role: 'user',
      content: params.message,
      is_emergency: false,
      sources: [],
    })
    .select(MESSAGE_SELECT_COLUMNS)
    .single();

  if (insertUserMessageError !== null || insertedUserMessage === null) {
    logger.error('Gagal menyimpan pesan pengguna', {
      userId: params.userId,
      sessionId: activeSessionRow.id,
      dbErrorCode: insertUserMessageError?.code,
      dbErrorMessage: insertUserMessageError?.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat menyimpan pesan Anda',
    });
  }

  const parsedUserMessage = messageRowSchema.safeParse(insertedUserMessage);
  if (!parsedUserMessage.success) {
    logger.error('Format pesan pengguna tersimpan tidak sesuai', {
      userId: params.userId,
      sessionId: activeSessionRow.id,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat membaca pesan tersimpan',
    });
  }

  const userMessageDto = mapMessageRowToDto(parsedUserMessage.data);
  const initialSessionSummary: ChatSessionSummaryDto = {
    id: activeSessionRow.id,
    title: activeSessionRow.title,
    last_message_preview: formatMessagePreview(userMessageDto.content),
    message_count: existingMessageCount + 1,
    created_at: activeSessionRow.created_at,
    updated_at: userMessageDto.created_at,
  };

  params.onSessionReady?.({
    session: initialSessionSummary,
    user_message: userMessageDto,
  });

  // Deteksi gawat darurat deterministik WAJIB sebelum memanggil LLM
  const emergencyResult = detectEmergencyRedFlags(params.message);
  let assistantContent: string;
  let isEmergencyResponse: boolean;
  let responseSources: readonly SourceCitationDto[];

  if (emergencyResult.kind === 'emergency') {
    logger.warn('Kondisi gawat darurat terdeteksi secara deterministik', {
      userId: params.userId,
      sessionId: activeSessionRow.id,
      category: emergencyResult.category,
    });
    assistantContent = emergencyResult.responseText;
    isEmergencyResponse = true;
    responseSources = [];
    params.onChunk?.(assistantContent);
  } else {
    assistantContent = await dependencies.llmClient.generateReply({
      systemInstruction: MEDICAL_SYSTEM_PROMPT,
      history: conversationHistory,
      onChunk: params.onChunk,
    });
    isEmergencyResponse = false;
    responseSources = deriveHealthSources(params.message);
  }

  // Simpan pesan asisten ke database
  const { data: insertedAssistantMessage, error: insertAssistantError } = await userClient
    .from('chat_messages')
    .insert({
      session_id: activeSessionRow.id,
      user_id: params.userId,
      role: 'assistant',
      content: assistantContent,
      is_emergency: isEmergencyResponse,
      sources: responseSources,
    })
    .select(MESSAGE_SELECT_COLUMNS)
    .single();

  if (insertAssistantError !== null || insertedAssistantMessage === null) {
    logger.error('Gagal menyimpan jawaban asisten', {
      userId: params.userId,
      sessionId: activeSessionRow.id,
      dbErrorCode: insertAssistantError?.code,
      dbErrorMessage: insertAssistantError?.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat menyimpan jawaban asisten',
    });
  }

  const parsedAssistantMessage = messageRowSchema.safeParse(insertedAssistantMessage);
  if (!parsedAssistantMessage.success) {
    logger.error('Format jawaban asisten tersimpan tidak sesuai', {
      userId: params.userId,
      sessionId: activeSessionRow.id,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat membaca jawaban asisten',
    });
  }

  const assistantMessageDto = mapMessageRowToDto(parsedAssistantMessage.data);
  const updatedTimestamp = assistantMessageDto.created_at;

  // Perbarui updated_at sesi dengan defense-in-depth .eq('user_id', userId)
  const { error: updateSessionError } = await userClient
    .from('chat_sessions')
    .update({ updated_at: updatedTimestamp })
    .eq('id', activeSessionRow.id)
    .eq('user_id', params.userId);

  if (updateSessionError !== null) {
    logger.warn('Gagal memperbarui timestamp sesi konsultasi', {
      userId: params.userId,
      sessionId: activeSessionRow.id,
      dbErrorCode: updateSessionError.code,
      dbErrorMessage: updateSessionError.message,
    });
  }

  const finalSessionSummary: ChatSessionSummaryDto = {
    id: activeSessionRow.id,
    title: activeSessionRow.title,
    last_message_preview: formatMessagePreview(assistantMessageDto.content),
    message_count: existingMessageCount + 2,
    created_at: activeSessionRow.created_at,
    updated_at: updatedTimestamp,
  };

  return {
    session: finalSessionSummary,
    user_message: userMessageDto,
    assistant_message: assistantMessageDto,
  };
}

export async function updateAssistantMessageFeedback(
  params: {
    readonly userId: UserId;
    readonly accessToken: string;
    readonly messageId: MessageId;
    readonly feedback: MessageFeedback;
  },
  dependencies: ChatServiceDependencies = defaultDependencies,
): Promise<ChatMessageDto> {
  const userClient = dependencies.createUserClient(params.accessToken);

  const { data: updatedRow, error: updateError } = await userClient
    .from('chat_messages')
    .update({ feedback: params.feedback })
    .eq('id', params.messageId)
    .eq('user_id', params.userId)
    .eq('role', 'assistant')
    .select(MESSAGE_SELECT_COLUMNS)
    .maybeSingle();

  if (updateError !== null) {
    logger.error('Gagal memperbarui umpan balik pesan', {
      userId: params.userId,
      messageId: params.messageId,
      dbErrorCode: updateError.code,
      dbErrorMessage: updateError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat menyimpan umpan balik',
    });
  }

  if (updatedRow === null) {
    throw new AppError({
      statusCode: 404,
      message: 'Pesan tidak ditemukan',
    });
  }

  const parsedUpdatedMessage = messageRowSchema.safeParse(updatedRow);
  if (!parsedUpdatedMessage.success) {
    logger.error('Format data pesan hasil pembaruan umpan balik tidak sesuai', {
      userId: params.userId,
      messageId: params.messageId,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat membaca hasil umpan balik',
    });
  }

  return mapMessageRowToDto(parsedUpdatedMessage.data);
}
