import axios, { type AxiosInstance } from 'axios';
import { z } from 'zod';
import { apiErrorPayloadSchema, type ApiFieldError } from '../types/auth.types';

const frontendEnvSchema = z.object({
  VITE_API_BASE_URL: z.string().trim().min(1).default('/api'),
});

export function resolveApiBaseUrl(rawEnv: unknown): string {
  const parsedEnv = frontendEnvSchema.safeParse(rawEnv);
  if (!parsedEnv.success) {
    return '/api';
  }
  return parsedEnv.data.VITE_API_BASE_URL;
}

export const API_REQUEST_TIMEOUT_MS = 20_000;

export const apiClient: AxiosInstance = axios.create({
  baseURL: resolveApiBaseUrl(import.meta.env),
  withCredentials: true,
  timeout: API_REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export class ApiClientError extends Error {
  readonly statusCode: number;
  readonly fieldErrors: readonly ApiFieldError[];

  constructor(params: {
    readonly message: string;
    readonly statusCode: number;
    readonly fieldErrors?: readonly ApiFieldError[];
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.statusCode = params.statusCode;
    this.fieldErrors = params.fieldErrors ?? [];
  }
}

export function normalizeApiError(unknownError: unknown): ApiClientError {
  if (unknownError instanceof ApiClientError) {
    return unknownError;
  }

  if (axios.isAxiosError(unknownError)) {
    const statusCode: number = unknownError.response?.status ?? 0;
    const parsedPayload = apiErrorPayloadSchema.safeParse(unknownError.response?.data);

    if (parsedPayload.success) {
      return new ApiClientError({
        message: parsedPayload.data.message,
        statusCode,
        fieldErrors: parsedPayload.data.errors,
      });
    }

    if (unknownError.code === 'ECONNABORTED') {
      return new ApiClientError({
        message: 'Permintaan melebihi batas waktu. Silakan coba lagi.',
        statusCode: 504,
      });
    }

    return new ApiClientError({
      message: 'Gagal terhubung ke server. Periksa koneksi internet Anda.',
      statusCode,
    });
  }

  if (unknownError instanceof Error) {
    return new ApiClientError({
      message: unknownError.message,
      statusCode: 500,
    });
  }

  return new ApiClientError({
    message: 'Terjadi kesalahan yang tidak terduga. Silakan coba lagi.',
    statusCode: 500,
  });
}

export function parseApiResponse<TData>(
  rawPayload: unknown,
  dataSchema: z.ZodType<TData>,
): TData {
  const envelopeSchema = z.object({
    success: z.literal(true),
    message: z.string(),
    data: dataSchema,
  });

  const parsedEnvelope = envelopeSchema.safeParse(rawPayload);
  if (!parsedEnvelope.success) {
    throw new ApiClientError({
      message: 'Format respons server tidak sesuai.',
      statusCode: 500,
    });
  }

  return parsedEnvelope.data.data;
}
