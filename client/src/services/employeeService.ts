import type { Employee, EmployeeStatus, WorkArrangement } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';

// Mock implementation of docs/api-contract.md's Employees section.

export interface ListEmployeesParams {
  search?: string;
  department?: string;
  status?: EmployeeStatus;
  arrangement?: WorkArrangement;
  page?: number;
}

export interface ListEmployeesResult {
  employees: Employee[];
  total: number;
}

export const employeeService = {
  async list(organizationId: string, params: ListEmployeesParams = {}): Promise<ListEmployeesResult> {
    await delay(150);
    return db.listEmployees(organizationId, params);
  },
};
