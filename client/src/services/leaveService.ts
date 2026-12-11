import type { LeaveRequest } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';

// Mock implementation of docs/api-contract.md's Leave Requests section,
// scoped to one employee — powers the Employee Profile's Leave tab.

export const leaveService = {
  async listForEmployee(employeeId: string): Promise<LeaveRequest[]> {
    await delay(150);
    return db.getLeaveRequests(employeeId);
  },
};
