import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { Toaster } from 'sonner';
import { homePathFor, useAuth } from '../lib/session';
import { AuthProvider } from '../lib/AuthProvider';
import { useTheme } from '../lib/theme';
import { ThemeProvider } from '../lib/ThemeProvider';
import { ConfirmProvider } from '../components/ui/Overlay';
import { PageTransition } from '../components/motion';
import { ErrorBoundary } from './ErrorBoundary';
import { MainLayout } from './MainLayout';
import { PageLoader } from './PageLoader';
import type { Role } from '../lib/types';

// Rota bazlı code splitting: her sayfa ayrı chunk, three.js ana bundle'a girmez.
const LandingPage = lazy(() => import('../features/landing/LandingPage'));
const LoginPage = lazy(() => import('../features/auth/LoginPage'));
const RegisterPage = lazy(() => import('../features/auth/RegisterPage'));
const VerifyEmailPage = lazy(() => import('../features/auth/VerifyEmailPage'));
const PostingsPage = lazy(() => import('../features/postings/PostingsPage'));
const PostingDetailPage = lazy(() => import('../features/postings/PostingDetailPage'));
const StudentDashboardPage = lazy(() => import('../features/student/StudentDashboardPage'));
const PublicProfilePage = lazy(() => import('../features/student/PublicProfilePage'));
const CompanyDashboardPage = lazy(() => import('../features/company/CompanyDashboardPage'));
const NotFoundPage = lazy(() => import('../features/shell/NotFoundPage'));

function RequireRole({ role, children }: { role: Role | Role[]; children: ReactNode }) {
  const { session } = useAuth();
  const location = useLocation();
  if (!session) return <Navigate to="/giris" replace state={{ from: location.pathname }} />;
  const allowed = Array.isArray(role) ? role : [role];
  if (!allowed.includes(session.role)) return <Navigate to={homePathFor(session.role)} replace />;
  return <>{children}</>;
}

function GuestOnly({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  if (session) return <Navigate to={homePathFor(session.role)} replace />;
  return <>{children}</>;
}

function AnimatedRoutes() {
  const location = useLocation();
  // Navbar sabit kalır; MainLayout yalnızca içerik alanını animasyonla değiştirir.
  // Auth sayfaları (tam ekran) burada pathname anahtarıyla animasyonlanır.
  const isAuth = ['/giris', '/kayit', '/dogrula'].includes(location.pathname);
  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<PageLoader />} key={isAuth ? location.pathname : 'main'}>
        <Routes location={location}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/ilanlar" element={<PostingsPage />} />
            <Route path="/ilanlar/:id" element={<PostingDetailPage />} />
            <Route path="/profil/:id" element={<RequireRole role={['Student', 'Company']}><PublicProfilePage /></RequireRole>} />
            <Route path="/ogrenci" element={<RequireRole role="Student"><StudentDashboardPage /></RequireRole>} />
            <Route path="/sirket" element={<RequireRole role="Company"><CompanyDashboardPage /></RequireRole>} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          {/* Auth sayfaları kendi tam ekran düzenini kullanır */}
          <Route path="/giris" element={<GuestOnly><PageTransition><LoginPage /></PageTransition></GuestOnly>} />
          <Route path="/kayit" element={<GuestOnly><PageTransition><RegisterPage /></PageTransition></GuestOnly>} />
          <Route path="/dogrula" element={<PageTransition><VerifyEmailPage /></PageTransition>} />
          {/* Eski adresler */}
          <Route path="/login" element={<Navigate to="/giris" replace />} />
          <Route path="/register" element={<Navigate to="/kayit" replace />} />
          <Route path="/postings" element={<Navigate to="/ilanlar" replace />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

function ThemedToaster() {
  const { theme } = useTheme();
  return <Toaster theme={theme} position="top-right" richColors closeButton toastOptions={{ className: 'font-sans' }} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <AuthProvider>
            <ConfirmProvider>
              <BrowserRouter>
                <AnimatedRoutes />
              </BrowserRouter>
              <ThemedToaster />
            </ConfirmProvider>
          </AuthProvider>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
