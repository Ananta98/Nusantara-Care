import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from '../../context/AuthContext';
import { ApiClientError } from '../../services/apiClient';
import * as authApi from '../../services/auth.api';
import { authUserSchema, type AuthUser } from '../../types/auth.types';
import { LandingPage } from '../../pages/landing';

function createMockUser(): AuthUser {
  return authUserSchema.parse({
    id: '33333333-4444-4555-8666-777777777777',
    full_name: 'Andi Wijaya',
    email: 'andi@email.id',
    role: 'user',
    disclaimer_accepted_at: null,
    created_at: '2026-12-03T10:30:00.000Z',
  });
}

function renderLandingPage(): {
  readonly setAuthenticatedUserMock: ReturnType<typeof vi.fn>;
  readonly clearAuthenticatedUserMock: ReturnType<typeof vi.fn>;
} {
  const setAuthenticatedUserMock = vi.fn();
  const clearAuthenticatedUserMock = vi.fn();

  const authContextValue: AuthContextValue = {
    authState: { kind: 'unauthenticated' },
    refreshSession: vi.fn(async () => undefined),
    setAuthenticatedUser: setAuthenticatedUserMock,
    clearAuthenticatedUser: clearAuthenticatedUserMock,
    signOut: vi.fn(async () => undefined),
  };

  function DashboardStub(): ReactNode {
    return <h1>Dashboard Nusantara Care</h1>;
  }

  function LoginStub(): ReactNode {
    return <h1>Masuk ke Akun Anda</h1>;
  }

  render(
    <AuthContext.Provider value={authContextValue}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardStub />} />
          <Route path="/login" element={<LoginStub />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );

  return { setAuthenticatedUserMock, clearAuthenticatedUserMock };
}

describe('LandingPage — Mulai Konsultasi auth cookie check', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('mengarahkan ke /dashboard ketika cookie sesi aktif (/api/auth/me sukses)', async () => {
    const mockUser = createMockUser();
    const fetchUserSpy = vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce(mockUser);
    const { setAuthenticatedUserMock } = renderLandingPage();

    fireEvent.click(screen.getByRole('button', { name: 'Mulai Konsultasi' }));

    expect(
      await screen.findByRole('heading', { name: 'Dashboard Nusantara Care' }),
    ).toBeInTheDocument();
    expect(fetchUserSpy).toHaveBeenCalledTimes(1);
    expect(setAuthenticatedUserMock).toHaveBeenCalledWith(mockUser);
  });

  it('mengarahkan ke /login ketika cookie sesi tidak ada atau tidak valid (401)', async () => {
    const fetchUserSpy = vi.spyOn(authApi, 'fetchCurrentUser').mockRejectedValueOnce(
      new ApiClientError({
        message: 'Belum login',
        statusCode: 401,
      }),
    );
    const { clearAuthenticatedUserMock } = renderLandingPage();

    fireEvent.click(screen.getByRole('button', { name: 'Mulai Konsultasi' }));

    expect(
      await screen.findByRole('heading', { name: 'Masuk ke Akun Anda' }),
    ).toBeInTheDocument();
    expect(fetchUserSpy).toHaveBeenCalledTimes(1);
    expect(clearAuthenticatedUserMock).toHaveBeenCalledTimes(1);
  });
});
