import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { OnboardingDraft, User } from '@people-flow/shared';
import { onboardingService } from '@/services/onboardingService';
import { paymentService } from '@/services/paymentService';
import { useAuthStore } from '@/store/authStore';
import { renderWithProviders } from '@/test/renderWithProviders';
import { PlanStep } from './PlanStep';

// Regression coverage for: going Back to this step after already paying (same
// plan) re-triggered a brand-new Paystack charge, and the "Pay & continue"
// button stayed clickable in the gap between Paystack returning a checkout
// URL and the full-page redirect actually happening.

vi.mock('@/services/onboardingService', () => ({
  onboardingService: {
    getDraft: vi.fn(),
    updateDraft: vi.fn(),
    complete: vi.fn(),
  },
}));

vi.mock('@/services/paymentService', () => ({
  paymentService: {
    initializePaystack: vi.fn(),
    verifyPaystack: vi.fn(),
    refundPaystack: vi.fn(),
  },
}));

const baseUser: User = {
  id: 'user_1',
  fullName: 'Grace Eze',
  email: 'grace@example.com',
  role: 'owner',
  organizationId: null,
  emailVerified: true,
};

function paidStarterDraft(): OnboardingDraft {
  return { userId: 'user_1', step: 4, plan: 'starter', companySize: '1-10' };
}

beforeEach(() => {
  vi.mocked(onboardingService.getDraft).mockReset();
  vi.mocked(onboardingService.updateDraft).mockReset();
  vi.mocked(paymentService.initializePaystack).mockReset();
  vi.mocked(paymentService.verifyPaystack).mockReset();
  vi.mocked(paymentService.refundPaystack).mockReset();
  useAuthStore.setState({ user: baseUser, isAuthenticated: true });
  // Paystack's redirect assigns window.location.href — jsdom doesn't
  // implement real navigation, so stub it out rather than let it warn/throw.
  Object.defineProperty(window, 'location', { value: { href: '' }, writable: true });
});

describe('PlanStep — no re-payment for an unchanged, already-paid plan', () => {
  it('shows "Continue" (not "Pay & continue") and advances without charging again', async () => {
    vi.mocked(onboardingService.getDraft).mockResolvedValue(paidStarterDraft());
    vi.mocked(onboardingService.updateDraft).mockResolvedValue({ ...paidStarterDraft(), step: 4 });
    const user = userEvent.setup();
    renderWithProviders(<PlanStep />, { route: '/onboarding/plan' });

    const continueButton = await screen.findByRole('button', { name: 'Continue' });
    expect(document.body.textContent).toMatch(/already paid for the Starter plan/);

    await user.click(continueButton);

    await waitFor(() => expect(onboardingService.updateDraft).toHaveBeenCalledWith('user_1', { step: 4 }));
    expect(paymentService.initializePaystack).not.toHaveBeenCalled();
  });

  it('switching to a different plan requires "Pay & continue" again, and disables the button once Paystack returns a checkout URL', async () => {
    vi.mocked(onboardingService.getDraft).mockResolvedValue(paidStarterDraft());
    vi.mocked(paymentService.initializePaystack).mockResolvedValue({
      authorizationUrl: 'https://paystack.test/pay/abc',
      reference: 'ref_abc',
    });
    const user = userEvent.setup();
    renderWithProviders(<PlanStep />, { route: '/onboarding/plan' });

    await screen.findByRole('button', { name: 'Continue' });
    await user.click(screen.getByText('Growth'));

    const payButton = await screen.findByRole('button', { name: 'Pay & continue' });
    await user.click(payButton);

    await waitFor(() => expect(paymentService.initializePaystack).toHaveBeenCalledWith('grace@example.com', 'growth'));
    // Same DOM node as `payButton` — its accessible name changes to "Please
    // wait…" once loading, so re-querying by the old name would fail; the
    // point is this exact button becomes unclickable, not what it's called.
    await waitFor(() => expect(payButton).toBeDisabled());
  });
});

describe('PlanStep — refunding a switched-away-from plan', () => {
  it('refunds the previous plan payment only after the new one verifies, then saves the new reference', async () => {
    vi.mocked(onboardingService.getDraft).mockResolvedValue({
      userId: 'user_1',
      step: 4,
      plan: 'starter',
      companySize: '1-10',
      lastPaymentReference: 'ref_starter_1',
    });
    vi.mocked(paymentService.verifyPaystack).mockResolvedValue({ verified: true, plan: 'growth' });
    vi.mocked(paymentService.refundPaystack).mockResolvedValue({ refunded: true });
    vi.mocked(onboardingService.updateDraft).mockResolvedValue({
      userId: 'user_1',
      step: 4,
      plan: 'growth',
      lastPaymentReference: 'ref_growth_1',
    });

    renderWithProviders(<PlanStep />, { route: '/onboarding/plan?reference=ref_growth_1' });

    await waitFor(() => expect(paymentService.verifyPaystack).toHaveBeenCalledWith('ref_growth_1'));
    await waitFor(() => expect(paymentService.refundPaystack).toHaveBeenCalledWith('ref_starter_1'));
    await waitFor(() =>
      expect(onboardingService.updateDraft).toHaveBeenCalledWith('user_1', {
        plan: 'growth',
        step: 4,
        lastPaymentReference: 'ref_growth_1',
      })
    );
  });

  it('does not refund anything on a first-ever payment (no prior reference)', async () => {
    vi.mocked(onboardingService.getDraft).mockResolvedValue({ userId: 'user_1', step: 3 });
    vi.mocked(paymentService.verifyPaystack).mockResolvedValue({ verified: true, plan: 'starter' });
    vi.mocked(onboardingService.updateDraft).mockResolvedValue({
      userId: 'user_1',
      step: 4,
      plan: 'starter',
      lastPaymentReference: 'ref_starter_1',
    });

    renderWithProviders(<PlanStep />, { route: '/onboarding/plan?reference=ref_starter_1' });

    await waitFor(() => expect(onboardingService.updateDraft).toHaveBeenCalled());
    expect(paymentService.refundPaystack).not.toHaveBeenCalled();
  });
});
