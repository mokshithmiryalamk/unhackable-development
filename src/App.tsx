import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';
import { HashScrollHandler } from '@/components/shared/HashScrollHandler';
import { ROUTES } from '@/config/routes';
import { PortalContentProvider } from '@/contexts/PortalContentContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import HomePage from '@/pages/public/HomePage';
import type { EventGuideTab } from '@/pages/public/EventGuidePage';

const ChallengesPage = lazy(() => import('@/pages/public/ChallengesPage'));
const EventGuidePage = lazy(() => import('@/pages/public/EventGuidePage'));

function LegacyGuideRedirect({ tab }: { tab: EventGuideTab }) {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  params.set('tab', tab);
  return <Navigate to={`${ROUTES.EVENT_GUIDE}?${params.toString()}`} replace />;
}

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
      Loading UNHACKABLE 2027...
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary sectionName="Application Root">
        <ThemeProvider>
          <PortalContentProvider>
            <BrowserRouter>
              <HashScrollHandler />
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  {/* Approved Public Destinations */}
                  <Route path={ROUTES.HOME} element={<HomePage />} />
                  <Route path={ROUTES.CHALLENGES} element={<ChallengesPage />} />
                  <Route path={ROUTES.EVENT_GUIDE} element={<EventGuidePage />} />

                  {/* Legacy Public Redirects */}
                  <Route path={ROUTES.ABOUT} element={<Navigate to="/#about" replace />} />
                  <Route path={ROUTES.SCHEDULE} element={<LegacyGuideRedirect tab="schedule" />} />
                  <Route path={ROUTES.GUIDELINES} element={<LegacyGuideRedirect tab="guidelines" />} />
                  <Route path={ROUTES.VENUE} element={<LegacyGuideRedirect tab="venue" />} />
                  <Route path={ROUTES.UPDATES} element={<LegacyGuideRedirect tab="announcements" />} />
                  <Route path={ROUTES.ANNOUNCEMENTS} element={<LegacyGuideRedirect tab="announcements" />} />
                  <Route path={ROUTES.ANNOUNCEMENT_CATEGORY} element={<LegacyGuideRedirect tab="announcements" />} />
                  <Route path={ROUTES.FAQ} element={<LegacyGuideRedirect tab="faqs" />} />
                  <Route path={ROUTES.RESOURCES} element={<LegacyGuideRedirect tab="resources" />} />

                  {/* Fallback (also catches unmounted excluded routes) */}
                  <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </PortalContentProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}

export default App;
