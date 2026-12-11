import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { RequireCompletedOnboarding, RequireOnboardingStep } from '@/components';

import { SignUpPage } from '@/pages/auth/SignUpPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { VerifyEmailPage } from '@/pages/auth/VerifyEmailPage';

import { OrganisationStep } from '@/pages/onboarding/OrganisationStep';
import { DetailsStep } from '@/pages/onboarding/DetailsStep';
import { PlanStep } from '@/pages/onboarding/PlanStep';
import { TeamStep } from '@/pages/onboarding/TeamStep';

import { DashboardEntry } from '@/pages/dashboard/DashboardEntry';
import { EmployeeFormEntry } from '@/pages/employees/EmployeeFormEntry';
import { EmployeeProfileEntry } from '@/pages/employees/EmployeeProfileEntry';
import { EmployeesEntry } from '@/pages/employees/EmployeesEntry';
import { ErrorPage } from '@/pages/ErrorPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

// Object-based route config (React Router v7 data router), not <Routes>/<Route>
// JSX. Add new routes here as plain objects — keep guards (RequireOnboardingStep,
// RequireCompletedOnboarding) wrapping `element` the same way the existing
// routes do. Each onboarding step's RequireOnboardingStep `step` number must
// match its position in the wizard — this is what stops skipping steps via URL.
// Everything nests under one root route so its errorElement catches a
// render/loader error from any page, instead of React Router's default
// "Hey developer" overlay.
export const router = createBrowserRouter([
  {
    element: <Outlet />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <Navigate to="/login" replace /> },

      { path: '/signup', element: <SignUpPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      // No RequireAuth here: verifying email is what CREATES the session.
      // VerifyEmailPage guards itself via the navigation state it expects.
      { path: '/verify-email', element: <VerifyEmailPage /> },

      {
        path: '/onboarding/organisation',
        element: (
          <RequireOnboardingStep step={1}>
            <OrganisationStep />
          </RequireOnboardingStep>
        ),
      },
      {
        path: '/onboarding/details',
        element: (
          <RequireOnboardingStep step={2}>
            <DetailsStep />
          </RequireOnboardingStep>
        ),
      },
      {
        path: '/onboarding/plan',
        element: (
          <RequireOnboardingStep step={3}>
            <PlanStep />
          </RequireOnboardingStep>
        ),
      },
      {
        path: '/onboarding/team',
        element: (
          <RequireOnboardingStep step={4}>
            <TeamStep />
          </RequireOnboardingStep>
        ),
      },

      {
        path: '/dashboard',
        element: (
          <RequireCompletedOnboarding>
            <DashboardEntry />
          </RequireCompletedOnboarding>
        ),
      },
      {
        path: '/employees',
        element: (
          <RequireCompletedOnboarding>
            <EmployeesEntry />
          </RequireCompletedOnboarding>
        ),
      },
      {
        path: '/employees/new',
        element: (
          <RequireCompletedOnboarding>
            <EmployeeFormEntry />
          </RequireCompletedOnboarding>
        ),
      },
      {
        path: '/employees/:id/edit',
        element: (
          <RequireCompletedOnboarding>
            <EmployeeFormEntry />
          </RequireCompletedOnboarding>
        ),
      },
      {
        path: '/employees/:id',
        element: (
          <RequireCompletedOnboarding>
            <EmployeeProfileEntry />
          </RequireCompletedOnboarding>
        ),
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
