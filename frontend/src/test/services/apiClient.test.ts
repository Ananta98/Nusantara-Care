import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  API_REQUEST_TIMEOUT_MS,
  apiClient,
  ApiClientError,
  normalizeApiError,
  parseApiResponse,
  resolveApiBaseUrl,
} from '../../services/apiClient';

describe('apiClient', () => {
  it('mengaktifkan withCredentials dan timeout 20 detik sesuai aturan keamanan', () => {
    expect(apiClient.defaults.withCredentials).toBe(true);
    expect(apiClient.defaults.timeout).toBe(API_REQUEST_TIMEOUT_MS);
    expect(API_REQUEST_TIMEOUT_MS).toBe(20_000);
  });

  it('memetakan VITE_API_BASE_URL dengan fallback aman ke /api', () => {
    expect(resolveApiBaseUrl({ VITE_API_BASE_URL: 'http://localhost:4000/api' })).toBe(
      'http://localhost:4000/api',
    );
    expect(resolveApiBaseUrl({})).toBe('/api');
    expect(resolveApiBaseUrl({ VITE_API_BASE_URL: '' })).toBe('/api');
  });

  it('mem-parsing envelope respons API yang valid dan menolak format rusak', () => {
    const healthDataSchema = z.object({ status: z.literal('ok') });
    const parsedHealth = parseApiResponse(
      { success: true, message: 'OK', data: { status: 'ok' } },
      healthDataSchema,
    );
    expect(parsedHealth.status).toBe('ok');

    expect(() =>
      parseApiResponse({ success: true, message: 'OK', data: { status: 'broken' } }, healthDataSchema),
    ).toThrow(ApiClientError);
  });

  it('menormalisasi error tak dikenal menjadi ApiClientError tanpa menelan error', () => {
    const normalized = normalizeApiError('unexpected');
    expect(normalized).toBeInstanceOf(ApiClientError);
    expect(normalized.statusCode).toBe(500);
  });
});
