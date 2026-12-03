import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { registerSchema, type RegisterInput } from '../../schemas/auth.schema';
import { normalizeApiError } from '../../services/apiClient';
import { registerAccount } from '../../services/auth.api';

type RegisterSubmitState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'submitting' }
  | { readonly kind: 'error'; readonly message: string; readonly statusCode: number };

function isRegisterFieldName(fieldName: string): fieldName is keyof RegisterInput {
  return fieldName === 'full_name' || fieldName === 'email' || fieldName === 'password';
}

function resolveRegisterErrorMessage(statusCode: number, serverMessage: string): string {
  if (statusCode === 409) {
    return 'Email sudah terdaftar';
  }
  if (statusCode === 429) {
    return serverMessage.trim().length > 0
      ? serverMessage
      : 'Terlalu banyak percobaan pendaftaran. Coba lagi 15 menit lagi.';
  }
  return serverMessage;
}

export function RegisterForm(): ReactNode {
  const navigate = useNavigate();
  const { setAuthenticatedUser } = useAuth();
  const { showSuccessToast, showErrorToast } = useToast();

  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);
  const [submitState, setSubmitState] = useState<RegisterSubmitState>({ kind: 'idle' });

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      full_name: '',
      email: '',
      password: '',
    },
  });

  const isSubmitting = submitState.kind === 'submitting';

  const handleRegisterSubmit = async (validatedRegisterInput: RegisterInput): Promise<void> => {
    setSubmitState({ kind: 'submitting' });

    try {
      const authenticatedUser = await registerAccount(validatedRegisterInput);
      setAuthenticatedUser(authenticatedUser);
      showSuccessToast('Registrasi berhasil!');
      await navigate('/dashboard', { replace: true });
    } catch (caughtError: unknown) {
      const normalizedError = normalizeApiError(caughtError);

      if (normalizedError.statusCode === 409) {
        setError('email', {
          type: 'server',
          message: 'Email sudah terdaftar',
        });
      }

      if (normalizedError.statusCode === 400 && normalizedError.fieldErrors.length > 0) {
        for (const fieldError of normalizedError.fieldErrors) {
          if (isRegisterFieldName(fieldError.field)) {
            setError(fieldError.field, {
              type: 'server',
              message: fieldError.message,
            });
          }
        }
      }

      const displayMessage = resolveRegisterErrorMessage(
        normalizedError.statusCode,
        normalizedError.message,
      );

      setSubmitState({
        kind: 'error',
        message: displayMessage,
        statusCode: normalizedError.statusCode,
      });
      showErrorToast(displayMessage);
    }
  };

  const hasFullNameError = Boolean(errors.full_name);
  const hasEmailError = Boolean(errors.email);
  const hasPasswordError = Boolean(errors.password);

  return (
    <form
      onSubmit={(submitEvent) => {
        void handleSubmit(handleRegisterSubmit)(submitEvent);
      }}
      noValidate
      className="flex flex-col gap-6"
    >
      {submitState.kind === 'error' && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-2 rounded-nc border border-error-border bg-error-bg p-4 text-meta font-medium text-error-ink"
        >
          <AlertCircle aria-hidden="true" className="h-5 w-5 shrink-0 text-error-border" />
          <span>{submitState.message}</span>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="register-full-name" className="text-meta font-semibold text-ink">
          Nama Lengkap
        </label>
        <input
          id="register-full-name"
          type="text"
          autoComplete="name"
          placeholder="Siti Rahmawati"
          disabled={isSubmitting}
          aria-invalid={hasFullNameError}
          aria-describedby={errors.full_name ? 'register-full-name-error' : undefined}
          className={`min-h-12 w-full rounded-nc border bg-sheet px-4 text-body text-ink placeholder:text-ink-muted/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-sand ${
            hasFullNameError ? 'border-error-border' : 'border-rule-strong'
          }`}
          {...register('full_name')}
        />
        {errors.full_name?.message && (
          <p id="register-full-name-error" role="alert" className="m-0 text-meta text-error-ink">
            {errors.full_name.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="register-email" className="text-meta font-semibold text-ink">
          Email
        </label>
        <input
          id="register-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="siti.rahma@email.id"
          disabled={isSubmitting}
          aria-invalid={hasEmailError}
          aria-describedby={errors.email ? 'register-email-error' : undefined}
          className={`min-h-12 w-full rounded-nc border bg-sheet px-4 text-body text-ink placeholder:text-ink-muted/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-sand ${
            hasEmailError ? 'border-error-border' : 'border-rule-strong'
          }`}
          {...register('email')}
        />
        {errors.email?.message && (
          <p id="register-email-error" role="alert" className="m-0 text-meta text-error-ink">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="register-password" className="text-meta font-semibold text-ink">
          Password
        </label>
        <div className="relative flex items-center">
          <input
            id="register-password"
            type={isPasswordVisible ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Masukkan password Anda"
            disabled={isSubmitting}
            aria-invalid={hasPasswordError}
            aria-describedby={
              errors.password ? 'register-password-error' : 'register-password-hint'
            }
            className={`min-h-12 w-full rounded-nc border bg-sheet py-2 pr-14 pl-4 text-body text-ink placeholder:text-ink-muted/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-sand ${
              hasPasswordError ? 'border-error-border' : 'border-rule-strong'
            }`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => {
              setIsPasswordVisible((previousVisibility) => !previousVisibility);
            }}
            disabled={isSubmitting}
            aria-label={isPasswordVisible ? 'Sembunyikan password' : 'Tampilkan password'}
            aria-pressed={isPasswordVisible}
            className="absolute right-0 inline-flex min-h-12 min-w-12 items-center justify-center rounded-nc text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPasswordVisible ? (
              <EyeOff aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Eye aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>
        {errors.password?.message ? (
          <p id="register-password-error" role="alert" className="m-0 text-meta text-error-ink">
            {errors.password.message}
          </p>
        ) : (
          <p id="register-password-hint" className="m-0 text-meta text-ink-muted">
            Minimal 6 karakter
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-nc bg-primary px-6 text-body font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting && <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />}
        <span>{isSubmitting ? 'Memproses...' : 'Daftar Akun'}</span>
      </button>

      <p className="m-0 flex flex-wrap items-center justify-center gap-2 text-center text-body text-ink-muted">
        <span>Sudah punya akun?</span>
        <Link
          to="/login"
          className="inline-flex min-h-12 items-center rounded-nc px-2 font-semibold text-primary hover:underline"
        >
          Masuk sekarang
        </Link>
      </p>
    </form>
  );
}
