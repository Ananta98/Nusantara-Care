import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastContainer } from '../../components/ui/ToastContainer';
import { AuthContext, type AuthContextValue } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';
import { ApiClientError } from '../../services/apiClient';
import * as dashboardApi from '../../services/dashboard.api';
import { authUserSchema, type AuthUser } from '../../types/auth.types';
import { dashboardSummarySchema, type DashboardSummary } from '../../types/chat.types';
import { DashboardPage } from '../../pages/dashboard';

function createMockUser(): AuthUser {
  return authUserSchema.parse({
    id: '22222222-3333-4444-8555-666666666666',
    full_name: 'Siti Rahmawati',
    email: 'siti.rahma@email.id',
    role: 'user',
    disclaimer_accepted_at: '2026-12-03T10:00:00.000Z',
    created_at: '2026-12-03T09:00:00.000Z',
  });
}

function createMockDashboardSummary(): DashboardSummary {
  return dashboardSummarySchema.parse({
    total_sessions: 2,
    recent_sessions: [
      {
        id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
        title: 'Tips meredakan demam ringan di rumah',
        last_message_preview: 'Perbanyak cairan, istirahat cukup, dan kompres air hangat.',
        message_count: 4,
        created_at: '2026-12-03T07:00:00.000Z',
        updated_at: '2026-12-03T07:20:00.000Z',
      },
    ],
    popular_topics: [
      {
        id: 'faq-batuk',
        title: 'Kapan batuk perlu diperiksa ke dokter?',
        prompt: 'Kapan batuk perlu diperiksa ke dokter?',
      },
      {
        id: 'faq-nyeri-dada',
        title: 'Tanda bahaya nyeri dada yang harus ke IGD',
        prompt: 'Apa tanda bahaya nyeri dada yang harus segera ke IGD?',
      },
    ],
  });
}

function ChatRouteStub(): ReactNode {
  const location = useLocation();
  const routeState: unknown = location.state;
  const initialPrompt =
    typeof routeState === 'object' &&
    routeState !== null &&
    'initialPrompt' in routeState &&
    typeof routeState.initialPrompt === 'string'
      ? routeState.initialPrompt
      : '';

  return (
    <div>
      <h1>Ruang Obrolan AI</h1>
      {initialPrompt && <p data-testid="initial-prompt">{initialPrompt}</p>}
    </div>
  );
}

function renderDashboardPage(): {
  readonly clearAuthenticatedUserMock: ReturnType<typeof vi.fn>;
} {
  const clearAuthenticatedUserMock = vi.fn();
  const authContextValue: AuthContextValue = {
    authState: { kind: 'authenticated', user: createMockUser() },
    refreshSession: vi.fn(async () => undefined),
    setAuthenticatedUser: vi.fn(),
    clearAuthenticatedUser: clearAuthenticatedUserMock,
    signOut: vi.fn(async () => undefined),
  };

  render(
    <ToastProvider>
      <AuthContext.Provider value={authContextValue}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <ToastContainer />
          <Routes>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/chat" element={<ChatRouteStub />} />
            <Route path="/chat/:sessionId" element={<h1>Detail Obrolan</h1>} />
            <Route path="/history" element={<h1>Riwayat Obrolan</h1>} />
            <Route path="/profile" element={<h1>Profil</h1>} />
            <Route path="/login" element={<h1>Halaman Login</h1>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </ToastProvider>,
  );

  return { clearAuthenticatedUserMock };
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('menampilkan loading skeleton selama data dashboard sedang dimuat lalu menampilkan ringkasan', async () => {
    let resolveSummary: ((value: DashboardSummary) => void) | null = null;
    const pendingPromise = new Promise<DashboardSummary>((resolve) => {
      resolveSummary = resolve;
    });

    vi.spyOn(dashboardApi, 'fetchDashboardSummary').mockReturnValueOnce(pendingPromise);
    renderDashboardPage();

    expect(
      screen.getByRole('status', { name: 'Memuat ringkasan dashboard' }),
    ).toBeInTheDocument();

    if (resolveSummary !== null) {
      (resolveSummary as (value: DashboardSummary) => void)(createMockDashboardSummary());
    }

    expect(await screen.findByRole('heading', { name: 'Halo, Siti Rahmawati' })).toBeInTheDocument();
    expect(screen.getByText('Tips meredakan demam ringan di rumah')).toBeInTheDocument();
    expect(screen.getByText('Kapan batuk perlu diperiksa ke dokter?')).toBeInTheDocument();
  });

  it('mengarahkan ke /chat dengan prompt awal saat topik FAQ populer diklik', async () => {
    vi.spyOn(dashboardApi, 'fetchDashboardSummary').mockResolvedValueOnce(
      createMockDashboardSummary(),
    );
    renderDashboardPage();

    const topicButton = await screen.findByRole('button', {
      name: 'Kapan batuk perlu diperiksa ke dokter?',
    });
    fireEvent.click(topicButton);

    expect(await screen.findByRole('heading', { name: 'Ruang Obrolan AI' })).toBeInTheDocument();
    expect(screen.getByTestId('initial-prompt')).toHaveTextContent(
      'Kapan batuk perlu diperiksa ke dokter?',
    );
  });

  it('menampilkan error state dan dapat memuat ulang data saat tombol Coba Lagi diklik', async () => {
    const fetchSpy = vi
      .spyOn(dashboardApi, 'fetchDashboardSummary')
      .mockRejectedValueOnce(
        new ApiClientError({
          message: 'Gagal mengambil ringkasan dashboard.',
          statusCode: 500,
        }),
      )
      .mockResolvedValueOnce(createMockDashboardSummary());

    renderDashboardPage();

    expect(await screen.findByText('Gagal memuat ringkasan dashboard')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Coba Lagi' }));

    expect(await screen.findByText('Tips meredakan demam ringan di rumah')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('membersihkan sesi dan redirect ke /login saat menerima 401', async () => {
    vi.spyOn(dashboardApi, 'fetchDashboardSummary').mockRejectedValueOnce(
      new ApiClientError({
        message: 'Unauthorized',
        statusCode: 401,
      }),
    );

    const { clearAuthenticatedUserMock } = renderDashboardPage();

    expect(await screen.findByRole('heading', { name: 'Halaman Login' })).toBeInTheDocument();
    expect(clearAuthenticatedUserMock).toHaveBeenCalledTimes(1);
    expect(
      screen.getByText('Sesi Anda telah berakhir. Silakan masuk kembali.'),
    ).toBeInTheDocument();
  });
});
