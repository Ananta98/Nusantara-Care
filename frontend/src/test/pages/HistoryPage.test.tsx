import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastContainer } from '../../components/ui/ToastContainer';
import { AuthContext, type AuthContextValue } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';
import * as sessionApi from '../../services/session.api';
import { authUserSchema, type AuthUser } from '../../types/auth.types';
import { chatSessionSummarySchema, type ChatSessionSummary } from '../../types/chat.types';
import { HistoryPage } from '../../pages/history';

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

function createMockSessions(): readonly ChatSessionSummary[] {
  const nowIso = new Date().toISOString();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);

  return [
    chatSessionSummarySchema.parse({
      id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
      title: 'Tips meredakan demam ringan di rumah',
      last_message_preview: 'Kompres hangat di dahi dan perbanyak minum air putih.',
      message_count: 4,
      created_at: nowIso,
      updated_at: nowIso,
    }),
    chatSessionSummarySchema.parse({
      id: 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff',
      title: 'Cara mengatasi sakit maag ringan setelah makan',
      last_message_preview: 'Makan dalam porsi kecil namun teratur.',
      message_count: 8,
      created_at: yesterdayDate.toISOString(),
      updated_at: yesterdayDate.toISOString(),
    }),
  ];
}

function renderHistoryPage(): void {
  const authContextValue: AuthContextValue = {
    authState: { kind: 'authenticated', user: createMockUser() },
    refreshSession: vi.fn(async () => undefined),
    setAuthenticatedUser: vi.fn(),
    clearAuthenticatedUser: vi.fn(),
    signOut: vi.fn(async () => undefined),
  };

  render(
    <ToastProvider>
      <AuthContext.Provider value={authContextValue}>
        <MemoryRouter initialEntries={['/history']}>
          <ToastContainer />
          <Routes>
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/chat" element={<h1>Chat Baru</h1>} />
            <Route path="/chat/:sessionId" element={<h1>Detail Sesi</h1>} />
            <Route path="/dashboard" element={<h1>Dashboard</h1>} />
            <Route path="/profile" element={<h1>Profil</h1>} />
            <Route path="/login" element={<h1>Login</h1>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </ToastProvider>,
  );
}

describe('HistoryPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('menampilkan sesi terkelompok kronologis (HARI INI, KEMARIN) dan dapat menghapus sesi setelah konfirmasi', async () => {
    const sessions = createMockSessions();
    vi.spyOn(sessionApi, 'fetchChatSessions').mockResolvedValue(sessions);
    const deleteSpy = vi.spyOn(sessionApi, 'deleteChatSession').mockResolvedValue(undefined);

    renderHistoryPage();

    expect(await screen.findByText('Tips meredakan demam ringan di rumah')).toBeInTheDocument();
    expect(screen.getByText('HARI INI')).toBeInTheDocument();
    expect(screen.getByText('KEMARIN')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Hapus sesi Tips meredakan demam ringan di rumah',
      }),
    );

    expect(
      screen.getByText(/Konfirmasi Hapus: .*Tips meredakan demam ringan di rumah/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hapus Sesi' }));

    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith('aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee');
    });

    expect(screen.queryByText('Tips meredakan demam ringan di rumah')).not.toBeInTheDocument();
    expect(screen.getByText('Sesi obrolan berhasil dihapus.')).toBeInTheDocument();
  });

  it('menampilkan empty state saat pencarian tidak menemukan hasil dan dapat di-reset', async () => {
    const fetchSpy = vi
      .spyOn(sessionApi, 'fetchChatSessions')
      .mockImplementation(async (query?: string) => {
        if (query && query.includes('migrain')) {
          return [];
        }
        return createMockSessions();
      });

    renderHistoryPage();
    expect(await screen.findByText('Tips meredakan demam ringan di rumah')).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Cari riwayat obrolan');
    fireEvent.change(searchInput, { target: { value: 'migrain kronis' } });

    expect(await screen.findByText('Pencarian Tidak Ditemukan')).toBeInTheDocument();
    expect(screen.getByText(/migrain kronis/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset Pencarian' }));

    expect(await screen.findByText('Tips meredakan demam ringan di rumah')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalled();
  });
});
