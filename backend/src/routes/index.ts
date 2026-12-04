import { Router, type Request, type Response } from 'express';
import type { AuthServiceDependencies } from '../services/auth.service.js';
import { buildSuccessResponse } from '../types/api.types.js';
import { createAuthRouter } from './auth.routes.js';

export interface CreateApiRouterOptions {
  readonly authDependencies?: AuthServiceDependencies;
}

export function createApiRouter(options?: CreateApiRouterOptions): Router {
  const router = Router();

  router.get('/health', (_request: Request, response: Response): void => {
    response.status(200).json(buildSuccessResponse('OK', { status: 'healthy' }));
  });

  router.use('/auth', createAuthRouter(options?.authDependencies));

  return router;
}

export const apiRouter: Router = createApiRouter();
