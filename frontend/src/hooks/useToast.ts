import { useContext } from 'react';
import { ToastContext, type ToastContextValue } from '../context/ToastContext';

export function useToast(): ToastContextValue {
  const toastContext = useContext(ToastContext);
  if (toastContext === null) {
    throw new Error('useToast harus digunakan di dalam ToastProvider');
  }
  return toastContext;
}
