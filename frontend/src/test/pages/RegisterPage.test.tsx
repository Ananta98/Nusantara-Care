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
import { RegisterPage } from '../../pages/register';

function createMockRegisteredUser(): AuthUser {
  return authUserSchema.parse({
    id: '22222222-3333-4444-8555-666666666666',
    full_name: 'Siti Rahmawati',
    email: 'siti.rahma@email.id',
    role: 'user',
    disclaimer_accepted_at: null,
    created_at: '2026-12-03T10:30:00.000Z',
  });
}

function renderRegisterPage(): {
  readonly setAuthenticatedUserMock: ReturnType<typeof vi.fn>;
} {
  const setAuthenticatedUserMock = vi.fn();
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
        <MemoryRouter initialEntries={['/register']}>
          <ToastContainer />
          <Routes>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<DashboardStub />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </ToastProvider>,
  );

  return { setAuthenticatedUserMock };
}

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('menampilkan pesan validasi Zod ketika nama, email, dan password tidak valid', async () => {
    const registerSpy = vi.spyOn(authApi, 'registerAccount');
    renderRegisterPage();

    fireEvent.change(screen.getByLabelText('Nama Lengkap'), {
      target: { value: 'A' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'email-salah' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Daftar Akun' }));

    expect(await screen.findByText('Nama minimal 2 karakter')).toBeInTheDocument();
    expect(await screen.findByText('Format email tidak valid')).toBeInTheDocument();
    expect(await screen.findByText('Password minimal 6 karakter')).toBeInTheDocument();
    expect(registerSpy).not.toHaveBeenCalled();
  });

  it('mengubah visibilitas password saat tombol toggle diklik', () => {
    renderRegisterPage();

    const passwordInput = screen.getByLabelText('Password');
    const toggleButton = screen.getByRole('button', { name: 'Tampilkan password' });

    expect(passwordInput).toHaveAttribute('type', 'password');
    fireEvent.click(toggleButton);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(
      screen.getByRole('button', { name: 'Sembunyikan password' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('berhasil registrasi, memperbarui AuthContext, menampilkan success toast, dan redirect ke /dashboard', async () => {
    const mockUser = createMockRegisteredUser();
    const registerSpy = vi.spyOn(authApi, 'registerAccount').mockResolvedValueOnce(mockUser);
    const { setAuthenticatedUserMock } = renderRegisterPage();

    fireEvent.change(screen.getByLabelText('Nama Lengkap'), {
      target: { value: '  Siti Rahmawati  ' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: '  siti.rahma@email.id  ' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Daftar Akun' }));

    await waitFor(() => {
      expect(registerSpy).toHaveBeenCalledWith({
        full_name: 'Siti Rahmawati',
        email: 'siti.rahma@email.id',
        password: 'rahasia123',
      });
    });

    expect(setAuthenticatedUserMock).toHaveBeenCalledWith(mockUser);
    expect(
      await screen.findByRole('heading', { name: 'Dashboard Nusantara Care' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Registrasi berhasil!')).toBeInTheDocument();
  });

  it('menampilkan error pada kolom email, banner, dan toast saat email sudah terdaftar (409)', async () => {
    vi.spyOn(authApi, 'registerAccount').mockRejectedValueOnce(
      new ApiClientError({
        message: 'Email sudah terdaftar',
        statusCode: 409,
      }),
    );
    renderRegisterPage();

    fireEvent.change(screen.getByLabelText('Nama Lengkap'), {
      target: { value: 'Siti Rahmawati' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'siti.rahma@email.id' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Daftar Akun' }));

    const duplicateMessages = await screen.findAllByText('Email sudah terdaftar');
    expect(duplicateMessages.length).toBeGreaterThanOrEqual(3);
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });

  it('memetakan field error validasi dari backend (400) ke kolom terkait', async () => {
    vi.spyOn(authApi, 'registerAccount').mockRejectedValueOnce(
      new ApiClientError({
        message: 'Data pendaftaran tidak valid',
        statusCode: 400,
        fieldErrors: [{ field: 'full_name', message: 'Nama lengkap tidak boleh kosong' }],
      }),
    );
    renderRegisterPage();

    fireEvent.change(screen.getByLabelText('Nama Lengkap'), {
      target: { value: 'Siti Rahmawati' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'siti.rahma@email.id' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Daftar Akun' }));

    expect(await screen.findByText('Nama lengkap tidak boleh kosong')).toBeInTheDocument();
  });

  it('menampilkan pesan rate limit saat status 429 diterima', async () => {
    vi.spyOn(authApi, 'registerAccount').mockRejectedValueOnce(
      new ApiClientError({
        message: 'Coba lagi 15 menit lagi',
        statusCode: 429,
      }),
    );
    renderRegisterPage();

    fireEvent.change(screen.getByLabelText('Nama Lengkap'), {
      target: { value: 'Siti Rahmawati' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'siti.rahma@email.id' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Daftar Akun' }));

    const rateLimitMessages = await screen.findAllByText('Coba lagi 15 menit lagi');
    expect(rateLimitMessages.length).toBeGreaterThanOrEqual(2);
  });
});
