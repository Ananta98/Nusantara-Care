import type { NextFunction, Request, RequestHandler, Response } from 'express';
import {
  sendUserChatMessage,
  updateAssistantMessageFeedback,
  type ChatServiceDependencies,
} from '../services/chat.service.js';
import {
  getUserSessionMessages,
  type SessionServiceDependencies,
} from '../services/session.service.js';
import { buildSuccessResponse, type UserProfileDto } from '../types/api.types.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';
import {
  messageIdParamSchema,
  sendChatMessageBodySchema,
  updateFeedbackBodySchema,
} from '../validators/chat.validator.js';
import { sessionIdParamSchema } from '../validators/session.validator.js';

export interface ChatControllers {
  readonly sendMessage: RequestHandler;
  readonly getHistoryMessages: RequestHandler;
  readonly updateFeedback: RequestHandler;
}

export interface CreateChatControllersOptions {
  readonly chatDependencies?: ChatServiceDependencies;
  readonly sessionDependencies?: SessionServiceDependencies;
}

function resolveAuthenticatedUser(request: Request): {
  readonly user: UserProfileDto;
  readonly accessToken: string;
} {
  if (request.user === undefined || request.accessToken === undefined) {
    throw new AppError({
      statusCode: 401,
      message: 'Sesi tidak valid, silakan login kembali',
    });
  }

  return {
    user: request.user,
    accessToken: request.accessToken,
  };
}

function acceptsEventStream(request: Request): boolean {
  const acceptHeader = request.headers.accept ?? '';
  return acceptHeader.includes('text/event-stream');
}

function writeSseEvent(response: Response, eventName: string, payload: unknown): void {
  response.write(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
}

export function createChatControllers(
  options?: CreateChatControllersOptions,
): ChatControllers {
  const sendMessage: RequestHandler = async (
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> => {
    let streamStarted = false;

    try {
      const authContext = resolveAuthenticatedUser(request);
      const validatedBody = sendChatMessageBodySchema.parse(request.body);
      const wantsStream = acceptsEventStream(request);

      if (!wantsStream) {
        const result = await sendUserChatMessage(
          {
            userId: authContext.user.id,
            accessToken: authContext.accessToken,
            disclaimerAcceptedAt: authContext.user.disclaimer_accepted_at,
            sessionId: validatedBody.session_id,
            message: validatedBody.message,
          },
          options?.chatDependencies,
        );

        response.status(201).json(buildSuccessResponse('Pesan berhasil dikirim', result));
        return;
      }

      const startSseHeaders = (): void => {
        if (streamStarted) {
          return;
        }
        streamStarted = true;
        response.status(200);
        response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        response.setHeader('Cache-Control', 'no-cache, no-transform');
        response.setHeader('Connection', 'keep-alive');
        response.setHeader('X-Accel-Buffering', 'no');
        response.flushHeaders();
      };

      const result = await sendUserChatMessage(
        {
          userId: authContext.user.id,
          accessToken: authContext.accessToken,
          disclaimerAcceptedAt: authContext.user.disclaimer_accepted_at,
          sessionId: validatedBody.session_id,
          message: validatedBody.message,
          onSessionReady: (readyEvent) => {
            startSseHeaders();
            writeSseEvent(response, 'session', readyEvent);
          },
          onChunk: (deltaText) => {
            startSseHeaders();
            writeSseEvent(response, 'chunk', { delta: deltaText });
          },
        },
        options?.chatDependencies,
      );

      startSseHeaders();
      writeSseEvent(response, 'done', result);
      response.end();
    } catch (caughtError: unknown) {
      if (streamStarted) {
        const errorMessage =
          caughtError instanceof AppError
            ? caughtError.message
            : 'Terjadi kesalahan pada server. Silakan coba lagi.';
        logger.error('Kesalahan terjadi saat streaming respons chat', {
          errorMessage: caughtError instanceof Error ? caughtError.message : 'Unknown error',
        });
        writeSseEvent(response, 'error', { message: errorMessage });
        response.end();
        return;
      }

      next(caughtError);
    }
  };

  const getHistoryMessages: RequestHandler = async (
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const authContext = resolveAuthenticatedUser(request);
      const validatedParams = sessionIdParamSchema.parse(request.params);
      const sessionMessages = await getUserSessionMessages(
        {
          userId: authContext.user.id,
          accessToken: authContext.accessToken,
          sessionId: validatedParams.sessionId,
        },
        options?.sessionDependencies,
      );

      response
        .status(200)
        .json(buildSuccessResponse('Riwayat pesan berhasil diambil', sessionMessages));
    } catch (caughtError: unknown) {
      next(caughtError);
    }
  };

  const updateFeedback: RequestHandler = async (
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const authContext = resolveAuthenticatedUser(request);
      const validatedParams = messageIdParamSchema.parse(request.params);
      const validatedBody = updateFeedbackBodySchema.parse(request.body);

      const updatedMessage = await updateAssistantMessageFeedback(
        {
          userId: authContext.user.id,
          accessToken: authContext.accessToken,
          messageId: validatedParams.messageId,
          feedback: validatedBody.feedback,
        },
        options?.chatDependencies,
      );

      response.status(200).json(
        buildSuccessResponse('Umpan balik berhasil disimpan', {
          message: updatedMessage,
        }),
      );
    } catch (caughtError: unknown) {
      next(caughtError);
    }
  };

  return {
    sendMessage,
    getHistoryMessages,
    updateFeedback,
  };
}
