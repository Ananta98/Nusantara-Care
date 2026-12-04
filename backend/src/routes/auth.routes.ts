import { Router } from 'express';
import { createAuthControllers } from '../controllers/auth.controller.js';
import { createLoginLimiter, createRegisterLimiter } from '../middlewares/rateLimiter.js';
import { createRequireAuthMiddleware } from '../middlewares/requireAuth.js';
import { validate } from '../middlewares/validate.js';
import type { AuthServiceDependencies } from '../services/auth.service.js';
import { loginBodySchema, registerBodySchema } from '../validators/auth.validator.js';

export function createAuthRouter(dependencies?: AuthServiceDependencies): Router {
  const authRouter = Router();
  const authControllers = createAuthControllers(dependencies);
  const requireAuthMiddleware = createRequireAuthMiddleware(dependencies);

  authRouter.post(
    '/register',
    createRegisterLimiter(),
    validate(registerBodySchema),
    authControllers.register,
  );

  authRouter.post(
    '/login',
    createLoginLimiter(),
    validate(loginBodySchema),
    authControllers.login,
  );

  authRouter.get('/me', requireAuthMiddleware, authControllers.getMe);

  authRouter.post('/logout', requireAuthMiddleware, authControllers.logout);

  return authRouter;
}
