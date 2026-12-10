import type { Organization } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';

// Mock implementation of docs/api-contract.md's Organization section.

export const organizationService = {
  async getById(id: string): Promise<Organization> {
    await delay(200);
    const org = db.findOrganizationById(id);
    if (!org) throw new Error('Organization not found.');
    return org;
  },
};
