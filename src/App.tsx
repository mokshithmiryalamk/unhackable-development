import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';
import { ROUTES } from '@/config/routes';
import { PortalContentProvider } from '@/contexts/PortalContentContext';

const HomePage = lazy(() => import('@/pages/public/HomePage'));
const SchedulePage = lazy(() => import('@/pages/public/SchedulePage'));
const ChallengesPage = lazy(() => import('@/pages/public/ChallengesPage'));
const GuidelinesPage = lazy(() => import('@/pages/public/GuidelinesPage'));
const UpdatesPage = lazy(() => import('@/pages/public/UpdatesPage'));
const ResultsPage = lazy(() => import('@/pages/public/ResultsPage'));
const AdminPlaceholderPage = lazy(
  () => import('@/pages/admin/AdminPlaceholderPage'),
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#03122E] font-[family-name:var(--font-mono)] text-xs tracking-wider text-[#92B2D6] uppercase">
      Loading UNHACKABLE 2027...
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary sectionName="Application Root">
        <PortalContentProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path={ROUTES.HOME} element={<HomePage />} />
                <Route path={ROUTES.SCHEDULE} element={<SchedulePage />} />
                <Route path={ROUTES.CHALLENGES} element={<ChallengesPage />} />
                <Route path={ROUTES.GUIDELINES} element={<GuidelinesPage />} />
                <Route path={ROUTES.UPDATES} element={<UpdatesPage />} />
                <Route path={ROUTES.RESULTS} element={<ResultsPage />} />
                <Route path={ROUTES.ADMIN} element={<AdminPlaceholderPage />} />
                <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </PortalContentProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}

export default App;
