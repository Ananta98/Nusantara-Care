import { rateLimit, type RateLimitRequestHandler } from 'express-rate-limit';
import type { Request } from 'express';
import type { ApiErrorResponse } from '../types/api.types.js';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

const RATE_LIMIT_PAYLOAD: ApiErrorResponse = {
  success: false,
  message: 'Coba lagi 15 menit lagi',
};

export function createRegisterLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: RATE_LIMIT_PAYLOAD,
  });
}

export function createLoginLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: RATE_LIMIT_PAYLOAD,
  });
}

export function createChatLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (request: Request): string => {
      return request.user?.id ?? request.ip ?? 'anonymous';
    },
    message: RATE_LIMIT_PAYLOAD,
  });
}

export const registerLimiter: RateLimitRequestHandler = createRegisterLimiter();
export const loginLimiter: RateLimitRequestHandler = createLoginLimiter();
export const chatLimiter: RateLimitRequestHandler = createChatLimiter();
