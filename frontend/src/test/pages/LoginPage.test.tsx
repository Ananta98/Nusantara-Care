import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastContainer } from '../../components/ui/ToastContainer';
import { AuthContext, type AuthContextValue } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';
import { ApiClientError } from '../../services/apiClient';
import * as authApi from '../../services/auth.api';
import { authUserSchema, type AuthUser } from '../../types/auth.types';
import { LoginPage } from '../../pages/login';

function createMockAuthUser(): AuthUser {
  return authUserSchema.parse({
    id: '11111111-2222-4333-8444-555555555555',
    full_name: 'Budi Santoso',
    email: 'budi.santoso@email.id',
    role: 'user',
    disclaimer_accepted_at: null,
    created_at: '2026-12-03T10:00:00.000Z',
  });
}

interface RenderLoginPageOptions {
  readonly setAuthenticatedUser?: (authenticatedUser: AuthUser) => void;
}

function renderLoginPage(options: RenderLoginPageOptions = {}): {
  readonly setAuthenticatedUserMock: ReturnType<typeof vi.fn>;
} {
  const setAuthenticatedUserMock = vi.fn(options.setAuthenticatedUser);
  const authContextValue: AuthContextValue = {
    authState: { kind: 'unauthenticated' },
    refreshSession: vi.fn(async () => undefined),
    setAuthenticatedUser: setAuthenticatedUserMock,
    clearAuthenticatedUser: vi.fn(),
    signOut: vi.fn(async () => undefined),
  };

  function DashboardStub(): ReactNode {
    return <h1>Dashboard Nusantara Care</h1>;
  }

  render(
    <ToastProvider>
      <AuthContext.Provider value={authContextValue}>
        <MemoryRouter initialEntries={['/login']}>
          <ToastContainer />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<DashboardStub />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </ToastProvider>,
  );

  return { setAuthenticatedUserMock };
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('menampilkan pesan validasi Zod ketika email tidak valid dan password terlalu pendek', async () => {
    const loginSpy = vi.spyOn(authApi, 'loginAccount');
    renderLoginPage();

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'bukan-format-email' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(await screen.findByText('Format email tidak valid')).toBeInTheDocument();
    expect(await screen.findByText('Password minimal 6 karakter')).toBeInTheDocument();
    expect(loginSpy).not.toHaveBeenCalled();
  });

  it('mengubah visibilitas password saat tombol toggle diklik', () => {
    renderLoginPage();

    const passwordInput = screen.getByLabelText('Password');
    const toggleButton = screen.getByRole('button', { name: 'Tampilkan password' });

    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(toggleButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(toggleButton);

    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(
      screen.getByRole('button', { name: 'Sembunyikan password' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('berhasil login, memperbarui AuthContext, menampilkan success toast, dan redirect ke /dashboard', async () => {
    const mockUser = createMockAuthUser();
    const loginSpy = vi.spyOn(authApi, 'loginAccount').mockResolvedValueOnce(mockUser);
    const { setAuthenticatedUserMock } = renderLoginPage();

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: '  budi.santoso@email.id  ' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }));

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledWith({
        email: 'budi.santoso@email.id',
        password: 'rahasia123',
      });
    });

    expect(setAuthenticatedUserMock).toHaveBeenCalledWith(mockUser);
    expect(
      await screen.findByRole('heading', { name: 'Dashboard Nusantara Care' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Login berhasil! Selamat datang kembali.')).toBeInTheDocument();
  });

  it('menampilkan error banner dan error toast saat kredensial salah (401)', async () => {
    vi.spyOn(authApi, 'loginAccount').mockRejectedValueOnce(
      new ApiClientError({
        message: 'Email atau password salah',
        statusCode: 401,
      }),
    );
    renderLoginPage();

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'budi.santoso@email.id' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'salah123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }));

    const errorMessages = await screen.findAllByText(
      'Email atau password salah. Silakan periksa kembali keduanya.',
    );
    expect(errorMessages.length).toBeGreaterThanOrEqual(2);
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true');
  });

  it('memetakan field error validasi dari backend (400) ke kolom terkait', async () => {
    vi.spyOn(authApi, 'loginAccount').mockRejectedValueOnce(
      new ApiClientError({
        message: 'Data tidak valid',
        statusCode: 400,
        fieldErrors: [{ field: 'email', message: 'Email wajib diisi dengan benar' }],
      }),
    );
    renderLoginPage();

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'budi.santoso@email.id' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(await screen.findByText('Email wajib diisi dengan benar')).toBeInTheDocument();
  });

  it('menampilkan pesan rate limit saat status 429 diterima', async () => {
    vi.spyOn(authApi, 'loginAccount').mockRejectedValueOnce(
      new ApiClientError({
        message: 'Coba lagi 15 menit lagi',
        statusCode: 429,
      }),
    );
    renderLoginPage();

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'budi.santoso@email.id' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }));

    const rateLimitMessages = await screen.findAllByText('Coba lagi 15 menit lagi');
    expect(rateLimitMessages.length).toBeGreaterThanOrEqual(2);
  });
});
