import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { normalizeApiError } from '../services/apiClient';
import { fetchDashboardSummary } from '../services/dashboard.api';
import type { DashboardSummary } from '../types/chat.types';
import { useAuth } from './useAuth';
import { useToast } from './useToast';

export type DashboardSummaryState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'success'; readonly summary: DashboardSummary }
  | { readonly kind: 'error'; readonly message: string; readonly statusCode: number };

export interface UseDashboardSummaryResult {
  readonly dashboardState: DashboardSummaryState;
  readonly reloadDashboard: () => Promise<void>;
}

export function useDashboardSummary(): UseDashboardSummaryResult {
  const navigate = useNavigate();
  const { clearAuthenticatedUser } = useAuth();
  const { showErrorToast } = useToast();

  const [dashboardState, setDashboardState] = useState<DashboardSummaryState>({ kind: 'loading' });

  const loadSummary = useCallback(async (): Promise<void> => {
    setDashboardState({ kind: 'loading' });

    try {
      const summaryData = await fetchDashboardSummary();
      setDashboardState({ kind: 'success', summary: summaryData });
    } catch (caughtError: unknown) {
      const normalizedError = normalizeApiError(caughtError);

      if (normalizedError.statusCode === 401) {
        clearAuthenticatedUser();
        showErrorToast('Sesi Anda telah berakhir. Silakan masuk kembali.');
        await navigate('/login', { replace: true });
        return;
      }

      setDashboardState({
        kind: 'error',
        message: normalizedError.message,
        statusCode: normalizedError.statusCode,
      });
      showErrorToast(normalizedError.message);
    }
  }, [clearAuthenticatedUser, navigate, showErrorToast]);

  useEffect(() => {
    let isActive = true;

    async function fetchInitialSummary(): Promise<void> {
      try {
        const summaryData = await fetchDashboardSummary();
        if (isActive) {
          setDashboardState({ kind: 'success', summary: summaryData });
        }
      } catch (caughtError: unknown) {
        if (!isActive) {
          return;
        }

        const normalizedError = normalizeApiError(caughtError);
        if (normalizedError.statusCode === 401) {
          clearAuthenticatedUser();
          showErrorToast('Sesi Anda telah berakhir. Silakan masuk kembali.');
          await navigate('/login', { replace: true });
          return;
        }

        setDashboardState({
          kind: 'error',
          message: normalizedError.message,
          statusCode: normalizedError.statusCode,
        });
        showErrorToast(normalizedError.message);
      }
    }

    void fetchInitialSummary();

    return () => {
      isActive = false;
    };
  }, [clearAuthenticatedUser, navigate, showErrorToast]);

  return {
    dashboardState,
    reloadDashboard: loadSummary,
  };
}
