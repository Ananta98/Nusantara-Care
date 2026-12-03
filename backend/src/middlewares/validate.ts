import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { z } from 'zod';
import type { ApiFieldError } from '../types/api.types.js';
import { AppError } from '../utils/appError.js';

type ValidationTarget = 'body' | 'params' | 'query';

export function validate<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  target: ValidationTarget = 'body',
): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const rawTarget: unknown = request[target];
    const parsedResult = schema.safeParse(rawTarget);

    if (!parsedResult.success) {
      const fieldErrors: ApiFieldError[] = parsedResult.error.issues.map((issue) => ({
        field: issue.path.join('.') || target,
        message: issue.message,
      }));

      const firstMessage = fieldErrors[0]?.message ?? 'Data permintaan tidak valid';
      next(
        new AppError({
          statusCode: 400,
          message: firstMessage,
          fieldErrors,
        }),
      );
      return;
    }

    if (target === 'body') {
      request.body = parsedResult.data;
    }

    next();
  };
}
