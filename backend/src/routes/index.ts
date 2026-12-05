import { Router, type Request, type Response } from 'express';
import type { AuthServiceDependencies } from '../services/auth.service.js';
import type { ChatServiceDependencies } from '../services/chat.service.js';
import type { SessionServiceDependencies } from '../services/session.service.js';
import { buildSuccessResponse } from '../types/api.types.js';
import { createAuthRouter } from './auth.routes.js';
import { createChatRouter } from './chat.routes.js';
import { createDashboardRouter } from './dashboard.routes.js';
import { createSessionRouter } from './session.routes.js';

export interface CreateApiRouterOptions {
  readonly authDependencies?: AuthServiceDependencies;
  readonly chatDependencies?: ChatServiceDependencies;
  readonly sessionDependencies?: SessionServiceDependencies;
}

export function createApiRouter(options?: CreateApiRouterOptions): Router {
  const router = Router();

  router.get('/health', (_request: Request, response: Response): void => {
    response.status(200).json(buildSuccessResponse('OK', { status: 'healthy' }));
  });

  router.use('/auth', createAuthRouter(options?.authDependencies));
  router.use(
    '/dashboard',
    createDashboardRouter({
      authDependencies: options?.authDependencies,
      sessionDependencies: options?.sessionDependencies,
    }),
  );
  router.use(
    '/sessions',
    createSessionRouter({
      authDependencies: options?.authDependencies,
      sessionDependencies: options?.sessionDependencies,
    }),
  );
  router.use(
    '/chat',
    createChatRouter({
      authDependencies: options?.authDependencies,
      chatDependencies: options?.chatDependencies,
      sessionDependencies: options?.sessionDependencies,
    }),
  );

  return router;
}

export const apiRouter: Router = createApiRouter();
