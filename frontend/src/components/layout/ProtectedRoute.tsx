import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function ProtectedRoute(): ReactNode {
  const { authState } = useAuth();

  switch (authState.kind) {
    case 'loading':
      return (
        <div
          role="status"
          aria-label="Memuat sesi pengguna"
          className="flex min-h-screen items-center justify-center bg-canvas p-6 text-body text-ink-muted"
        >
          Memuat sesi Anda...
        </div>
      );
    case 'unauthenticated':
      return <Navigate to="/login" replace />;
    case 'authenticated':
      return <Outlet />;
    default: {
      const exhaustiveCheck: never = authState;
      return exhaustiveCheck;
    }
  }
}
