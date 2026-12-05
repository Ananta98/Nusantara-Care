import { Router } from 'express';
import { createChatControllers } from '../controllers/chat.controller.js';
import { createChatLimiter } from '../middlewares/rateLimiter.js';
import { createRequireAuthMiddleware } from '../middlewares/requireAuth.js';
import { validate } from '../middlewares/validate.js';
import type { AuthServiceDependencies } from '../services/auth.service.js';
import type { ChatServiceDependencies } from '../services/chat.service.js';
import type { SessionServiceDependencies } from '../services/session.service.js';
import {
  messageIdParamSchema,
  sendChatMessageBodySchema,
  updateFeedbackBodySchema,
} from '../validators/chat.validator.js';
import { sessionIdParamSchema } from '../validators/session.validator.js';

export interface CreateChatRouterOptions {
  readonly authDependencies?: AuthServiceDependencies;
  readonly chatDependencies?: ChatServiceDependencies;
  readonly sessionDependencies?: SessionServiceDependencies;
}

export function createChatRouter(options?: CreateChatRouterOptions): Router {
  const chatRouter = Router();
  const requireAuthMiddleware = createRequireAuthMiddleware(options?.authDependencies);
  const chatRateLimiter = createChatLimiter();
  const chatControllers = createChatControllers({
    chatDependencies: options?.chatDependencies,
    sessionDependencies: options?.sessionDependencies,
  });

  chatRouter.use(requireAuthMiddleware);

  chatRouter.post(
    '/messages',
    chatRateLimiter,
    validate(sendChatMessageBodySchema, 'body'),
    chatControllers.sendMessage,
  );

  chatRouter.get(
    '/messages/:sessionId',
    validate(sessionIdParamSchema, 'params'),
    chatControllers.getHistoryMessages,
  );

  chatRouter.patch(
    '/messages/:messageId/feedback',
    validate(messageIdParamSchema, 'params'),
    validate(updateFeedbackBodySchema, 'body'),
    chatControllers.updateFeedback,
  );

  return chatRouter;
}
