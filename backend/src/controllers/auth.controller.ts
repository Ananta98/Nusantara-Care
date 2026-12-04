import type { NextFunction, Request, RequestHandler, Response } from 'express';
import {
  loginUser,
  logoutUser,
  registerUser,
  type AuthServiceDependencies,
} from '../services/auth.service.js';
import { buildSuccessResponse } from '../types/api.types.js';
import { AppError } from '../utils/appError.js';
import { clearAuthCookies, setAuthCookies } from '../utils/cookies.js';
import { loginBodySchema, registerBodySchema } from '../validators/auth.validator.js';

export interface AuthControllers {
  readonly register: RequestHandler;
  readonly login: RequestHandler;
  readonly getMe: RequestHandler;
  readonly logout: RequestHandler;
}

const getMeHandler: RequestHandler = (
  request: Request,
  response: Response,
  next: NextFunction,
): void => {
  const authenticatedUser = request.user;
  if (authenticatedUser === undefined) {
    next(
      new AppError({
        statusCode: 401,
        message: 'Sesi tidak valid, silakan login kembali',
      }),
    );
    return;
  }

  response
    .status(200)
    .json(buildSuccessResponse('Profil berhasil diambil', { user: authenticatedUser }));
};

export function createAuthControllers(dependencies?: AuthServiceDependencies): AuthControllers {
  const register: RequestHandler = async (
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const validatedBody = registerBodySchema.parse(request.body);
      const authSession = await registerUser(validatedBody, dependencies);

      setAuthCookies(response, authSession.tokens);
      response
        .status(201)
        .json(buildSuccessResponse('Registrasi berhasil', { user: authSession.user }));
    } catch (caughtError: unknown) {
      next(caughtError);
    }
  };

  const login: RequestHandler = async (
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const validatedBody = loginBodySchema.parse(request.body);
      const authSession = await loginUser(validatedBody, dependencies);

      setAuthCookies(response, authSession.tokens);
      response
        .status(200)
        .json(buildSuccessResponse('Login berhasil', { user: authSession.user }));
    } catch (caughtError: unknown) {
      next(caughtError);
    }
  };

  const logout: RequestHandler = async (
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      await logoutUser(request.accessToken, dependencies);
      clearAuthCookies(response);
      response.status(200).json(buildSuccessResponse('Logout berhasil', null));
    } catch (caughtError: unknown) {
      clearAuthCookies(response);
      next(caughtError);
    }
  };

  return {
    register,
    login,
    getMe: getMeHandler,
    logout,
  };
}
