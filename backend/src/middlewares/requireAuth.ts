import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import {
  resolveAuthenticatedSession,
  type AuthServiceDependencies,
} from '../services/auth.service.js';
import { AppError } from '../utils/appError.js';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
  clearAuthCookies,
  setAuthCookies,
} from '../utils/cookies.js';

const cookieRecordSchema = z.record(z.string(), z.unknown());

function readCookieString(cookies: unknown, cookieName: string): string | undefined {
  const parsedCookies = cookieRecordSchema.safeParse(cookies);
  if (!parsedCookies.success) {
    return undefined;
  }

  const rawValue = parsedCookies.data[cookieName];
  if (typeof rawValue !== 'string') {
    return undefined;
  }

  const trimmedValue = rawValue.trim();
  return trimmedValue.length > 0 ? trimmedValue : undefined;
}

export function createRequireAuthMiddleware(
  dependencies?: AuthServiceDependencies,
): RequestHandler {
  return async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    const accessToken = readCookieString(request.cookies, ACCESS_TOKEN_COOKIE_NAME);
    const refreshToken = readCookieString(request.cookies, REFRESH_TOKEN_COOKIE_NAME);

    try {
      const resolvedSession = await resolveAuthenticatedSession(
        { accessToken, refreshToken },
        dependencies,
      );

      if (resolvedSession.refreshedTokens !== null) {
        setAuthCookies(response, resolvedSession.refreshedTokens);
      }

      request.user = resolvedSession.user;
      request.accessToken = resolvedSession.accessToken;
      next();
    } catch (caughtError: unknown) {
      if (caughtError instanceof AppError && caughtError.statusCode === 401) {
        clearAuthCookies(response);
      }
      next(caughtError);
    }
  };
}

export const requireAuth: RequestHandler = createRequireAuthMiddleware();
