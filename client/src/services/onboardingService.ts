import type { OnboardingDraft, Organization } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';
import { authService } from './authService';

// Mock implementation of docs/api-contract.md's Onboarding section.

export const onboardingService = {
  async getDraft(userId: string): Promise<OnboardingDraft> {
    await delay(200);
    return db.getDraft(userId);
  },

  async updateDraft(userId: string, patch: Partial<OnboardingDraft>): Promise<OnboardingDraft> {
    await delay(300);
    return db.updateDraft(userId, patch);
  },

  async complete(userId: string): Promise<Organization> {
    await delay();
    const org = db.completeOnboarding(userId);
    const user = db.findUserById(userId);
    if (user) authService.updateSessionUser(db.toPublicUser(user));
    return org;
  },
};
