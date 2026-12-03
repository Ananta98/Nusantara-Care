import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function GuestRoute(): ReactNode {
  const { authState } = useAuth();

  switch (authState.kind) {
    case 'loading':
      return (
        <div
          role="status"
          aria-label="Memeriksa status autentikasi"
          className="flex min-h-screen items-center justify-center bg-canvas p-6 text-body text-ink-muted"
        >
          Memeriksa sesi...
        </div>
      );
    case 'authenticated':
      return <Navigate to="/dashboard" replace />;
    case 'unauthenticated':
      return <Outlet />;
    default: {
      const exhaustiveCheck: never = authState;
      return exhaustiveCheck;
    }
  }
}
