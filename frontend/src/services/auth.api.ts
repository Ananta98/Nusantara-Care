import { z } from 'zod';
import type { LoginInput, RegisterInput, UpdateProfileInput } from '../schemas/auth.schema';
import { authUserSchema, type AuthUser } from '../types/auth.types';
import { apiClient, normalizeApiError, parseApiResponse } from './apiClient';

const userDataWrapperSchema = z.object({
  user: authUserSchema,
});

export async function registerAccount(registerInput: RegisterInput): Promise<AuthUser> {
  try {
    const httpResponse = await apiClient.post<unknown>('/auth/register', registerInput);
    const parsedData = parseApiResponse(httpResponse.data, userDataWrapperSchema);
    return parsedData.user;
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}

export async function loginAccount(loginInput: LoginInput): Promise<AuthUser> {
  try {
    const httpResponse = await apiClient.post<unknown>('/auth/login', loginInput);
    const parsedData = parseApiResponse(httpResponse.data, userDataWrapperSchema);
    return parsedData.user;
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  try {
    const httpResponse = await apiClient.get<unknown>('/auth/me');
    const parsedData = parseApiResponse(httpResponse.data, userDataWrapperSchema);
    return parsedData.user;
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}

export async function updateUserProfile(profileInput: UpdateProfileInput): Promise<AuthUser> {
  try {
    const httpResponse = await apiClient.patch<unknown>('/auth/profile', profileInput);
    const parsedData = parseApiResponse(httpResponse.data, userDataWrapperSchema);
    return parsedData.user;
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}

export async function acceptMedicalDisclaimer(): Promise<AuthUser> {
  try {
    const httpResponse = await apiClient.post<unknown>('/auth/accept-disclaimer');
    const parsedData = parseApiResponse(httpResponse.data, userDataWrapperSchema);
    return parsedData.user;
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}

export async function logoutAccount(): Promise<void> {
  try {
    await apiClient.post<unknown>('/auth/logout');
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}
