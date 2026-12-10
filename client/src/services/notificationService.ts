import type { ActivityLogEntry } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';

// Mock implementation of docs/api-contract.md's Notifications section.

export const notificationService = {
  async list(organizationId: string): Promise<ActivityLogEntry[]> {
    await delay(150);
    return db.getRecentActivity(organizationId);
  },

  async markAllRead(organizationId: string): Promise<ActivityLogEntry[]> {
    await delay(150);
    return db.markAllActivityRead(organizationId);
  },
};
