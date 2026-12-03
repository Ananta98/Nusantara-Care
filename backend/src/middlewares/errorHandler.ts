import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import type { ApiErrorResponse, ApiFieldError } from '../types/api.types.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';

function isBodyParserSyntaxError(caughtError: unknown): caughtError is SyntaxError & { status: number } {
  return (
    caughtError instanceof SyntaxError &&
    'status' in caughtError &&
    typeof caughtError.status === 'number' &&
    caughtError.status === 400
  );
}

export function notFoundHandler(_request: Request, response: Response): void {
  const payload: ApiErrorResponse = {
    success: false,
    message: 'Endpoint tidak ditemukan',
  };
  response.status(404).json(payload);
}

export function errorHandler(
  caughtError: unknown,
  request: Request,
  response: Response,
  _next: NextFunction,
): void {
  if (caughtError instanceof AppError) {
    logger.warn('Application error handled', {
      method: request.method,
      path: request.originalUrl,
      statusCode: caughtError.statusCode,
      errorMessage: caughtError.message,
    });

    const payload: ApiErrorResponse = {
      success: false,
      message: caughtError.message,
      ...(caughtError.fieldErrors !== undefined ? { errors: caughtError.fieldErrors } : {}),
    };

    response.status(caughtError.statusCode).json(payload);
    return;
  }

  if (caughtError instanceof ZodError) {
    const fieldErrors: ApiFieldError[] = caughtError.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));

    const firstMessage = fieldErrors[0]?.message ?? 'Data permintaan tidak valid';
    const payload: ApiErrorResponse = {
      success: false,
      message: firstMessage,
      errors: fieldErrors,
    };

    response.status(400).json(payload);
    return;
  }

  if (isBodyParserSyntaxError(caughtError)) {
    const payload: ApiErrorResponse = {
      success: false,
      message: 'Format JSON pada body permintaan tidak valid',
    };
    response.status(400).json(payload);
    return;
  }

  const errorDetail =
    caughtError instanceof Error ? caughtError.message : 'Unknown non-Error exception';

  logger.error('Unhandled server error', {
    method: request.method,
    path: request.originalUrl,
    errorDetail,
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const payload: ApiErrorResponse = {
    success: false,
    message: isProduction
      ? 'Terjadi kesalahan pada server. Silakan coba lagi.'
      : `Terjadi kesalahan pada server: ${errorDetail}`,
  };

  response.status(500).json(payload);
}
