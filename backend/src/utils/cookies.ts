import type { CookieOptions, Response } from 'express';
import { getEnv, type BackendEnv } from '../config/env.js';

export const ACCESS_TOKEN_COOKIE_NAME = 'nc_access_token';
export const REFRESH_TOKEN_COOKIE_NAME = 'nc_refresh_token';

const ACCESS_TOKEN_MAX_AGE_MS = 60 * 60 * 1000; // 1 jam
const REFRESH_TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari

export function buildAuthCookieOptions(
  backendEnv: Pick<BackendEnv, 'NODE_ENV' | 'COOKIE_SAME_SITE'>,
  maxAgeMs?: number,
): CookieOptions {
  const isSecure =
    backendEnv.NODE_ENV === 'production' || backendEnv.COOKIE_SAME_SITE === 'none';

  const cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: isSecure,
    sameSite: backendEnv.COOKIE_SAME_SITE,
    path: '/',
  };

  if (maxAgeMs !== undefined) {
    cookieOptions.maxAge = maxAgeMs;
  }

  return cookieOptions;
}

export function setAuthCookies(
  response: Response,
  tokens: { readonly accessToken: string; readonly refreshToken: string },
  envOverride?: Pick<BackendEnv, 'NODE_ENV' | 'COOKIE_SAME_SITE'>,
): void {
  const cookieEnv = envOverride ?? getEnv();

  response.cookie(
    ACCESS_TOKEN_COOKIE_NAME,
    tokens.accessToken,
    buildAuthCookieOptions(cookieEnv, ACCESS_TOKEN_MAX_AGE_MS),
  );
  response.cookie(
    REFRESH_TOKEN_COOKIE_NAME,
    tokens.refreshToken,
    buildAuthCookieOptions(cookieEnv, REFRESH_TOKEN_MAX_AGE_MS),
  );
}

export function clearAuthCookies(
  response: Response,
  envOverride?: Pick<BackendEnv, 'NODE_ENV' | 'COOKIE_SAME_SITE'>,
): void {
  const cookieEnv = envOverride ?? getEnv();
  const baseOptions = buildAuthCookieOptions(cookieEnv);

  response.clearCookie(ACCESS_TOKEN_COOKIE_NAME, baseOptions);
  response.clearCookie(REFRESH_TOKEN_COOKIE_NAME, baseOptions);
}
