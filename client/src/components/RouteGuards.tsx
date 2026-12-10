import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { onboardingService } from '@/services/onboardingService';

// RequireAuth: must be logged in at all, regardless of onboarding status.
export function RequireAuth({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// RequireCompletedOnboarding: guards /dashboard — logged in AND onboarded.
export function RequireCompletedOnboarding({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user?.organizationId) return <Navigate to="/onboarding/organisation" replace />;
  return <>{children}</>;
}

const ONBOARDING_STEP_PATH: Record<1 | 2 | 3 | 4, string> = {
  1: '/onboarding/organisation',
  2: '/onboarding/details',
  3: '/onboarding/plan',
  4: '/onboarding/team',
};

// RequireOnboardingStep: logged in, not yet fully onboarded, AND must have
// actually completed every step before this one — this is what stops someone
// reaching /onboarding/team (and finishing with blank data) by typing the URL
// directly, without ever filling in the organisation/details/plan steps.
// Going BACKWARD to revisit/edit an earlier step is still allowed.
export function RequireOnboardingStep({ step, children }: { step: 1 | 2 | 3 | 4; children: ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();

  const { data: draft, isLoading } = useQuery({
    queryKey: ['onboardingDraft', user?.id],
    queryFn: () => onboardingService.getDraft(user!.id),
    enabled: !!user,
  });

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.organizationId) return <Navigate to="/dashboard" replace />;
  if (isLoading) return null;

  const reachedStep = (draft?.step ?? 1) as 1 | 2 | 3 | 4;
  if (step > reachedStep) {
    return <Navigate to={ONBOARDING_STEP_PATH[reachedStep]} replace />;
  }
  return <>{children}</>;
}
