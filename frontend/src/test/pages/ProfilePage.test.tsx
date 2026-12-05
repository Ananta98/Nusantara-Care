import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastContainer } from '../../components/ui/ToastContainer';
import { AuthContext, type AuthContextValue } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';
import { authUserSchema, type AuthUser } from '../../types/auth.types';
import { ProfilePage } from '../../pages/profile';

function createAuthenticatedUser(): AuthUser {
  return authUserSchema.parse({
    id: '22222222-3333-4444-8555-666666666666',
    full_name: 'Siti Rahmawati',
    email: 'siti.rahma@email.id',
    role: 'user',
    disclaimer_accepted_at: null,
    created_at: '2026-12-04T09:00:00.000Z',
  });
}

function renderProfilePage(signOutMock: () => Promise<void>): void {
  const authContextValue: AuthContextValue = {
    authState: {
      kind: 'authenticated',
      user: createAuthenticatedUser(),
    },
    refreshSession: vi.fn(async () => undefined),
    setAuthenticatedUser: vi.fn(),
    clearAuthenticatedUser: vi.fn(),
    signOut: signOutMock,
  };

  function LoginStub(): ReactNode {
    return <h1>Masuk ke Akun Anda</h1>;
  }

  render(
    <ToastProvider>
      <AuthContext.Provider value={authContextValue}>
        <MemoryRouter initialEntries={['/profile']}>
          <ToastContainer />
          <Routes>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/login" element={<LoginStub />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </ToastProvider>,
  );
}

describe('ProfilePage', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('menampilkan informasi profil dari sesi autentikasi dan bagian Tentang Nusantara Care', () => {
    const signOutMock = vi.fn(async () => undefined);
    renderProfilePage(signOutMock);

    expect(screen.getByRole('heading', { name: 'Profil & Tentang', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Siti Rahmawati', level: 2 })).toBeInTheDocument();
    expect(screen.getAllByText('siti.rahma@email.id').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Tim Pengembang Nusantara Care')).toBeInTheDocument();
    expect(screen.getByText(/bukan pengganti dokter/i)).toBeInTheDocument();
  });

  it('memanggil signOut, menampilkan toast sukses, dan mengarahkan ke /login saat klik Keluar dari Akun', async () => {
    const signOutMock = vi.fn(async () => undefined);
    renderProfilePage(signOutMock);

    fireEvent.click(screen.getByRole('button', { name: 'Keluar dari Akun' }));

    await waitFor(() => {
      expect(signOutMock).toHaveBeenCalledTimes(1);
    });
    expect(
      await screen.findByRole('heading', { name: 'Masuk ke Akun Anda' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Anda berhasil keluar dari akun.')).toBeInTheDocument();
  });
});
