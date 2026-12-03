import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { UserRole } from '../types/api.types.js';
import { AppError } from '../utils/appError.js';

export function requireRole(...allowedRoles: readonly UserRole[]): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    if (request.user === undefined) {
      next(
        new AppError({
          statusCode: 401,
          message: 'Sesi tidak valid, silakan login kembali',
        }),
      );
      return;
    }

    if (!allowedRoles.includes(request.user.role)) {
      next(
        new AppError({
          statusCode: 403,
          message: 'Anda tidak memiliki izin untuk mengakses sumber daya ini',
        }),
      );
      return;
    }

    next();
  };
}
