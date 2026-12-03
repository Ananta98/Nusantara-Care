import { dashboardSummarySchema, type DashboardSummary } from '../types/chat.types';
import { apiClient, normalizeApiError, parseApiResponse } from './apiClient';

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  try {
    const httpResponse = await apiClient.get<unknown>('/dashboard/summary');
    return parseApiResponse(httpResponse.data, dashboardSummarySchema);
  } catch (caughtError: unknown) {
    throw normalizeApiError(caughtError);
  }
}
