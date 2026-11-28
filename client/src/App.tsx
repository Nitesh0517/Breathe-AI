import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from '@/context/AppContext';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { Skeleton } from '@/components/ui/skeleton';

const LandingPage = lazy(() =>
  import('@/pages/LandingPage').then((m) => ({ default: m.LandingPage })),
);
const OnboardingPage = lazy(() =>
  import('@/pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
);
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const AssistantPage = lazy(() =>
  import('@/pages/AssistantPage').then((m) => ({ default: m.AssistantPage })),
);
const PlannerPage = lazy(() =>
  import('@/pages/PlannerPage').then((m) => ({ default: m.PlannerPage })),
);
const IndoorGuidePage = lazy(() =>
  import('@/pages/IndoorGuidePage').then((m) => ({ default: m.IndoorGuidePage })),
);
const MobilityPage = lazy(() =>
  import('@/pages/MobilityPage').then((m) => ({ default: m.MobilityPage })),
);
const FamilyProtectionPage = lazy(() =>
  import('@/pages/FamilyProtectionPage').then((m) => ({
    default: m.FamilyProtectionPage,
  })),
);
const ImpactTrackerPage = lazy(() =>
  import('@/pages/ImpactTrackerPage').then((m) => ({ default: m.ImpactTrackerPage })),
);

function RouteFallback() {
  return (
    <div className="space-y-4 p-6" role="status" aria-label="Loading page">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <ErrorBoundary>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route element={<DashboardLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/onboarding" element={<OnboardingPage />} />
                  <Route path="/assistant" element={<AssistantPage />} />
                  <Route path="/planner" element={<PlannerPage />} />
                  <Route path="/indoor-guide" element={<IndoorGuidePage />} />
                  <Route path="/mobility" element={<MobilityPage />} />
                  <Route path="/family" element={<FamilyProtectionPage />} />
                  <Route path="/impact" element={<ImpactTrackerPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
          <Toaster />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
