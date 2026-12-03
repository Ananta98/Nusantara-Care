import type { ReactNode } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { GuestRoute } from './components/layout/GuestRoute';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { ToastContainer } from './components/ui/ToastContainer';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RoutePlaceholderPage } from './pages/RoutePlaceholderPage';

export function App(): ReactNode {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <ToastContainer />
          <Routes>
            <Route path="/" element={<LandingPage />} />

            <Route element={<GuestRoute />}>
              <Route
                path="/login"
                element={
                  <RoutePlaceholderPage
                    title="Masuk ke Nusantara Care"
                    description="Halaman autentikasi login siap dikembangkan pada tahap berikutnya."
                  />
                }
              />
              <Route
                path="/register"
                element={
                  <RoutePlaceholderPage
                    title="Daftar Akun Nusantara Care"
                    description="Halaman registrasi akun siap dikembangkan pada tahap berikutnya."
                  />
                }
              />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route
                path="/dashboard"
                element={
                  <RoutePlaceholderPage
                    title="Dashboard Nusantara Care"
                    description="Ringkasan aktivitas dan topik kesehatan populer."
                  />
                }
              />
              <Route
                path="/history"
                element={
                  <RoutePlaceholderPage
                    title="Riwayat Obrolan"
                    description="Daftar percakapan kesehatan Anda."
                  />
                }
              />
              <Route
                path="/chat"
                element={
                  <RoutePlaceholderPage
                    title="Ruang Obrolan AI"
                    description="Mulai percakapan kesehatan baru."
                  />
                }
              />
              <Route
                path="/chat/:sessionId"
                element={
                  <RoutePlaceholderPage
                    title="Ruang Obrolan AI"
                    description="Memuat ulang riwayat percakapan."
                  />
                }
              />
              <Route
                path="/profile"
                element={
                  <RoutePlaceholderPage
                    title="Profil & Tentang Nusantara Care"
                    description="Pengaturan akun dan informasi disclaimer medis."
                  />
                }
              />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
