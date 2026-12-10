import type { ActivityLogEntry, DashboardStats } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';

// Mock implementation of docs/api-contract.md's Dashboard section.

export interface DashboardSummary {
  stats: DashboardStats;
  recentActivity: ActivityLogEntry[];
}

export const dashboardService = {
  async getSummary(organizationId: string): Promise<DashboardSummary> {
    await delay();
    return {
      stats: db.getDashboardStats(organizationId),
      recentActivity: db.getRecentActivity(organizationId),
    };
  },
};
