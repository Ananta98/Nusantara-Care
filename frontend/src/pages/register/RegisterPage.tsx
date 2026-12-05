import type { ReactNode } from 'react';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { RegisterForm } from '../../components/auth/RegisterForm';

export function RegisterPage(): ReactNode {
  return (
    <AuthLayout
      heading="Buat Akun Baru"
      subtitle="Mulai konsultasi kesehatan awal Anda secara privat."
      mobileHeaderActionLabel="Masuk"
      mobileHeaderActionTo="/login"
    >
      <RegisterForm />
    </AuthLayout>
  );
}
