import { Router } from 'express';
import { createDashboardControllers } from '../controllers/dashboard.controller.js';
import { createRequireAuthMiddleware } from '../middlewares/requireAuth.js';
import type { AuthServiceDependencies } from '../services/auth.service.js';
import type { SessionServiceDependencies } from '../services/session.service.js';

export interface CreateDashboardRouterOptions {
  readonly authDependencies?: AuthServiceDependencies;
  readonly sessionDependencies?: SessionServiceDependencies;
}

export function createDashboardRouter(options?: CreateDashboardRouterOptions): Router {
  const dashboardRouter = Router();
  const requireAuthMiddleware = createRequireAuthMiddleware(options?.authDependencies);
  const dashboardControllers = createDashboardControllers(options?.sessionDependencies);

  dashboardRouter.get('/summary', requireAuthMiddleware, dashboardControllers.getSummary);

  return dashboardRouter;
}
