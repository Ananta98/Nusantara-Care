import { Router } from 'express';
import { createSessionControllers } from '../controllers/session.controller.js';
import { createRequireAuthMiddleware } from '../middlewares/requireAuth.js';
import { validate } from '../middlewares/validate.js';
import type { AuthServiceDependencies } from '../services/auth.service.js';
import type { SessionServiceDependencies } from '../services/session.service.js';
import {
  listSessionsQuerySchema,
  sessionIdParamSchema,
} from '../validators/session.validator.js';

export interface CreateSessionRouterOptions {
  readonly authDependencies?: AuthServiceDependencies;
  readonly sessionDependencies?: SessionServiceDependencies;
}

export function createSessionRouter(options?: CreateSessionRouterOptions): Router {
  const sessionRouter = Router();
  const requireAuthMiddleware = createRequireAuthMiddleware(options?.authDependencies);
  const sessionControllers = createSessionControllers(options?.sessionDependencies);

  sessionRouter.use(requireAuthMiddleware);

  sessionRouter.get(
    '/',
    validate(listSessionsQuerySchema, 'query'),
    sessionControllers.listSessions,
  );

  sessionRouter.get(
    '/:sessionId/messages',
    validate(sessionIdParamSchema, 'params'),
    sessionControllers.getSessionMessages,
  );

  sessionRouter.delete(
    '/:sessionId',
    validate(sessionIdParamSchema, 'params'),
    sessionControllers.deleteSession,
  );

  return sessionRouter;
}
