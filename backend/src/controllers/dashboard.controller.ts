import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { getDashboardSummary } from '../services/dashboard.service.js';
import type { SessionServiceDependencies } from '../services/session.service.js';
import { buildSuccessResponse } from '../types/api.types.js';
import { AppError } from '../utils/appError.js';

export interface DashboardControllers {
  readonly getSummary: RequestHandler;
}

export function createDashboardControllers(
  dependencies?: SessionServiceDependencies,
): DashboardControllers {
  const getSummary: RequestHandler = async (
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (request.user === undefined || request.accessToken === undefined) {
        throw new AppError({
          statusCode: 401,
          message: 'Sesi tidak valid, silakan login kembali',
        });
      }

      const dashboardSummary = await getDashboardSummary(
        {
          userId: request.user.id,
          accessToken: request.accessToken,
        },
        dependencies,
      );

      response
        .status(200)
        .json(buildSuccessResponse('Ringkasan dashboard berhasil diambil', dashboardSummary));
    } catch (caughtError: unknown) {
      next(caughtError);
    }
  };

  return {
    getSummary,
  };
}
