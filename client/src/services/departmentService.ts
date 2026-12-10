import type { Department } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';

// Mock implementation of docs/api-contract.md's Departments section.

export const departmentService = {
  async list(organizationId: string): Promise<Department[]> {
    await delay(150);
    return db.getDepartments(organizationId);
  },
};
