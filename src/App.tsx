import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';
import { HashScrollHandler } from '@/components/shared/HashScrollHandler';
import { appEnv } from '@/config/env';
import { ROUTES } from '@/config/routes';
import { PortalContentProvider } from '@/contexts/PortalContentContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import HomePage from '@/pages/public/HomePage';

const AboutPage = lazy(() => import('@/pages/public/AboutPage'));
const LiveHubPage = lazy(() => import('@/pages/public/LiveHubPage'));
const SchedulePage = lazy(() => import('@/pages/public/SchedulePage'));
const DayGuidePage = lazy(() => import('@/pages/public/DayGuidePage'));
const TeamsPage = lazy(() => import('@/pages/public/TeamsPage'));
const SelectionsPage = lazy(() => import('@/pages/public/SelectionsPage'));
const AnnouncementsHubPage = lazy(() => import('@/pages/public/AnnouncementsHubPage'));
const AnnouncementCategoryPage = lazy(() => import('@/pages/public/AnnouncementCategoryPage'));
const ChallengesPage = lazy(() => import('@/pages/public/ChallengesPage'));
const GuidelinesPage = lazy(() => import('@/pages/public/GuidelinesPage'));
const UpdatesPage = lazy(() => import('@/pages/public/UpdatesPage'));
const ResultsPage = lazy(() => import('@/pages/public/ResultsPage'));
const ResourcesPage = lazy(() => import('@/pages/public/ResourcesPage'));
const VenuePage = lazy(() => import('@/pages/public/VenuePage'));
const GalleryPage = lazy(() => import('@/pages/public/GalleryPage'));
const FaqPage = lazy(() => import('@/pages/public/FaqPage'));
const SupportCentrePage = lazy(() => import('@/pages/public/SupportCentrePage'));
const RegisterStatusPage = lazy(() => import('@/pages/public/RegisterStatusPage'));
const ActivatePage = lazy(() => import('@/pages/public/ActivatePage'));
const LoginPage = lazy(() => import('@/pages/public/LoginPage'));
const DisplayPage = lazy(() => import('@/pages/public/DisplayPage'));
const ParticipantPortalPage = lazy(
  () => import('@/pages/participant/ParticipantPortalPage'),
);
const AdminPage = lazy(() => import('@/pages/admin/AdminPage'));
const DemoParticipantPage = lazy(() => import('@/pages/demo/DemoParticipantPage'));
const DemoOrganizerPage = lazy(() => import('@/pages/demo/DemoOrganizerPage'));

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
                  <Route path={ROUTES.HOME} element={<HomePage />} />
                  <Route path={ROUTES.ABOUT} element={<AboutPage />} />
                  <Route path={ROUTES.LIVE} element={<LiveHubPage />} />
                  <Route path={ROUTES.SCHEDULE} element={<SchedulePage />} />
                  <Route path={ROUTES.DAY_GUIDE} element={<DayGuidePage />} />
                  <Route path={ROUTES.TEAMS} element={<TeamsPage />} />
                  <Route path={ROUTES.SELECTIONS} element={<SelectionsPage />} />
                  <Route path={ROUTES.ANNOUNCEMENTS} element={<AnnouncementsHubPage />} />
                  <Route path={ROUTES.ANNOUNCEMENT_CATEGORY} element={<AnnouncementCategoryPage />} />
                  <Route path={ROUTES.CHALLENGES} element={<ChallengesPage />} />
                  <Route path={ROUTES.GUIDELINES} element={<GuidelinesPage />} />
                  <Route path={ROUTES.UPDATES} element={<UpdatesPage />} />
                  <Route path={ROUTES.RESULTS} element={<ResultsPage />} />
                  <Route path={ROUTES.RESOURCES} element={<ResourcesPage />} />
                  <Route path={ROUTES.VENUE} element={<VenuePage />} />
                  <Route path={ROUTES.GALLERY} element={<GalleryPage />} />
                  <Route path={ROUTES.FAQ} element={<FaqPage />} />
                  <Route path={ROUTES.SUPPORT} element={<SupportCentrePage />} />
                  <Route path={ROUTES.REGISTER_STATUS} element={<RegisterStatusPage />} />
                  <Route path={ROUTES.ACTIVATE} element={<ActivatePage />} />
                  <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                  <Route path={`${ROUTES.PARTICIPANT}/*`} element={<ParticipantPortalPage />} />
                  <Route path={ROUTES.DISPLAY} element={<DisplayPage />} />
                  <Route path={ROUTES.ADMIN} element={<AdminPage />} />
                  {appEnv.isReviewMode && (
                    <>
                      <Route path={ROUTES.DEMO_PARTICIPANT} element={<DemoParticipantPage />} />
                      <Route path={ROUTES.DEMO_ORGANIZER} element={<DemoOrganizerPage />} />
                    </>
                  )}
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
