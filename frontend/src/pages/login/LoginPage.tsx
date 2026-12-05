import type { ReactNode } from 'react';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { LoginForm } from '../../components/auth/LoginForm';

export function LoginPage(): ReactNode {
  return (
    <AuthLayout
      heading="Masuk ke Akun Anda"
      subtitle="Masukkan email dan password terdaftar untuk melanjutkan."
      mobileHeaderActionLabel="Daftar"
      mobileHeaderActionTo="/register"
    >
      <LoginForm />
    </AuthLayout>
  );
}
