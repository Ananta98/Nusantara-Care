import { useContext } from 'react';
import { AuthContext, type AuthContextValue } from '../context/AuthContext';

export function useAuth(): AuthContextValue {
  const authContext = useContext(AuthContext);
  if (authContext === null) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return authContext;
}
