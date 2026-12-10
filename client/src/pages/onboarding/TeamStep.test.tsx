import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { OnboardingDraft, User } from '@people-flow/shared';
import { onboardingService } from '@/services/onboardingService';
import { useAuthStore } from '@/store/authStore';
import { renderWithProviders } from '@/test/renderWithProviders';
import { TeamStep } from './TeamStep';

// Regression coverage for: this step is HR-admin-only (no Employee role here
// — see TeamStep.tsx), and "+ Add another" used to always add a new row even
// past a plan's HR-admin cap (Starter's default two blank rows silently
// exceeded its 1-admin limit before the user typed anything).

vi.mock('@/services/onboardingService', () => ({
  onboardingService: {
    getDraft: vi.fn(),
    updateDraft: vi.fn(),
    complete: vi.fn(),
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

function mockDraft(overrides: Partial<OnboardingDraft> = {}): OnboardingDraft {
  return { userId: 'user_1', step: 4, plan: 'starter', ...overrides };
}

beforeEach(() => {
  vi.mocked(onboardingService.getDraft).mockReset();
  useAuthStore.setState({ user: baseUser, isAuthenticated: true });
});

describe('TeamStep — plan-based HR admin cap', () => {
  it('defaults to a single invite row, not two', async () => {
    vi.mocked(onboardingService.getDraft).mockResolvedValue(mockDraft());
    renderWithProviders(<TeamStep />);

    const emailInputs = await screen.findAllByPlaceholderText('colleague@company.com');
    expect(emailInputs).toHaveLength(1);
  });

  it('Starter (max 1 HR admin): "+ Add another" is hidden once the cap is already reached', async () => {
    vi.mocked(onboardingService.getDraft).mockResolvedValue(mockDraft({ plan: 'starter' }));
    renderWithProviders(<TeamStep />);
    await screen.findAllByPlaceholderText('colleague@company.com');

    await waitFor(() => expect(document.body.textContent).toMatch(/includes 1 HR admin seat(?!s)/));
    expect(screen.queryByRole('button', { name: '+ Add another' })).not.toBeInTheDocument();
  });

  it('Growth (max 3 HR admins): "+ Add another" works until the cap is reached, then disappears', async () => {
    vi.mocked(onboardingService.getDraft).mockResolvedValue(mockDraft({ plan: 'growth' }));
    const user = userEvent.setup();
    renderWithProviders(<TeamStep />);
    await screen.findAllByPlaceholderText('colleague@company.com');
    // The invite rows render immediately from local state, independent of the
    // draft query — wait for the plan-derived hint text specifically, since
    // that's the signal that `draft.plan` has actually arrived.
    await waitFor(() => expect(document.body.textContent).toMatch(/includes 3 HR admin seats/));

    const addAnother = screen.getByRole('button', { name: '+ Add another' });
    await user.click(addAnother);
    expect(await screen.findAllByPlaceholderText('colleague@company.com')).toHaveLength(2);
    expect(screen.getByRole('button', { name: '+ Add another' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '+ Add another' }));
    expect(await screen.findAllByPlaceholderText('colleague@company.com')).toHaveLength(3);
    expect(screen.queryByRole('button', { name: '+ Add another' })).not.toBeInTheDocument();
  });
});
