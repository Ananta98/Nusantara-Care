import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { createApiRouter } from './routes/index.js';
import type { AuthServiceDependencies } from './services/auth.service.js';
import type { ChatServiceDependencies } from './services/chat.service.js';
import type { SessionServiceDependencies } from './services/session.service.js';

export interface CreateAppOptions {
  readonly corsOrigin: string;
  readonly authDependencies?: AuthServiceDependencies;
  readonly chatDependencies?: ChatServiceDependencies;
  readonly sessionDependencies?: SessionServiceDependencies;
}

function resolveCorsOrigin(rawCorsOrigin: string): string | string[] {
  const origins = rawCorsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  if (origins.length <= 1) {
    return origins[0] ?? rawCorsOrigin;
  }

  return origins;
}

export function createApp(options: CreateAppOptions): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });
  app.use(
    cors({
      origin: resolveCorsOrigin(options.corsOrigin),
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));

  app.use(
    '/api',
    createApiRouter({
      authDependencies: options.authDependencies,
      chatDependencies: options.chatDependencies,
      sessionDependencies: options.sessionDependencies,
    }),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
