import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';

export type ToastVariant = 'success' | 'error';

export interface ToastItem {
  readonly id: string;
  readonly variant: ToastVariant;
  readonly message: string;
}

export interface ToastContextValue {
  readonly toasts: readonly ToastItem[];
  readonly showSuccessToast: (message: string) => void;
  readonly showErrorToast: (message: string) => void;
  readonly dismissToast: (toastId: string) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_AUTO_DISMISS_MS = 4_500;

interface ToastProviderProps {
  readonly children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps): ReactNode {
  const [toasts, setToasts] = useState<readonly ToastItem[]>([]);

  const dismissToast = useCallback((toastId: string): void => {
    setToasts((previousToasts) => previousToasts.filter((toastItem) => toastItem.id !== toastId));
  }, []);

  const enqueueToast = useCallback(
    (variant: ToastVariant, message: string): void => {
      const generatedToastId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const nextToast: ToastItem = {
        id: generatedToastId,
        variant,
        message,
      };

      setToasts((previousToasts) => [...previousToasts, nextToast]);

      window.setTimeout(() => {
        dismissToast(generatedToastId);
      }, TOAST_AUTO_DISMISS_MS);
    },
    [dismissToast],
  );

  const showSuccessToast = useCallback(
    (message: string): void => {
      enqueueToast('success', message);
    },
    [enqueueToast],
  );

  const showErrorToast = useCallback(
    (message: string): void => {
      enqueueToast('error', message);
    },
    [enqueueToast],
  );

  const contextValue = useMemo<ToastContextValue>(
    () => ({
      toasts,
      showSuccessToast,
      showErrorToast,
      dismissToast,
    }),
    [toasts, showSuccessToast, showErrorToast, dismissToast],
  );

  return <ToastContext.Provider value={contextValue}>{children}</ToastContext.Provider>;
}
