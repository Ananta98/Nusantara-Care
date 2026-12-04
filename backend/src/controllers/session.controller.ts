import type { NextFunction, Request, RequestHandler, Response } from 'express';
import {
  deleteUserSession,
  getUserSessionMessages,
  listUserSessions,
  type SessionServiceDependencies,
} from '../services/session.service.js';
import { buildSuccessResponse } from '../types/api.types.js';
import { AppError } from '../utils/appError.js';
import {
  listSessionsQuerySchema,
  sessionIdParamSchema,
} from '../validators/session.validator.js';

export interface SessionControllers {
  readonly listSessions: RequestHandler;
  readonly getSessionMessages: RequestHandler;
  readonly deleteSession: RequestHandler;
}

function resolveAuthenticatedContext(request: Request): {
  readonly userId: NonNullable<Request['user']>['id'];
  readonly accessToken: string;
} {
  if (request.user === undefined || request.accessToken === undefined) {
    throw new AppError({
      statusCode: 401,
      message: 'Sesi tidak valid, silakan login kembali',
    });
  }

  return {
    userId: request.user.id,
    accessToken: request.accessToken,
  };
}

export function createSessionControllers(
  dependencies?: SessionServiceDependencies,
): SessionControllers {
  const listSessions: RequestHandler = async (
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const authContext = resolveAuthenticatedContext(request);
      const validatedQuery = listSessionsQuerySchema.parse(request.query);
      const sessions = await listUserSessions(
        {
          userId: authContext.userId,
          accessToken: authContext.accessToken,
          searchQuery: validatedQuery.q,
        },
        dependencies,
      );

      response
        .status(200)
        .json(buildSuccessResponse('Riwayat konsultasi berhasil diambil', { sessions }));
    } catch (caughtError: unknown) {
      next(caughtError);
    }
  };

  const getSessionMessages: RequestHandler = async (
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const authContext = resolveAuthenticatedContext(request);
      const validatedParams = sessionIdParamSchema.parse(request.params);
      const sessionMessages = await getUserSessionMessages(
        {
          userId: authContext.userId,
          accessToken: authContext.accessToken,
          sessionId: validatedParams.sessionId,
        },
        dependencies,
      );

      response
        .status(200)
        .json(buildSuccessResponse('Riwayat pesan berhasil diambil', sessionMessages));
    } catch (caughtError: unknown) {
      next(caughtError);
    }
  };

  const deleteSession: RequestHandler = async (
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const authContext = resolveAuthenticatedContext(request);
      const validatedParams = sessionIdParamSchema.parse(request.params);
      const deletedResult = await deleteUserSession(
        {
          userId: authContext.userId,
          accessToken: authContext.accessToken,
          sessionId: validatedParams.sessionId,
        },
        dependencies,
      );

      response
        .status(200)
        .json(buildSuccessResponse('Sesi konsultasi berhasil dihapus', deletedResult));
    } catch (caughtError: unknown) {
      next(caughtError);
    }
  };

  return {
    listSessions,
    getSessionMessages,
    deleteSession,
  };
}
