import type { ActivityLogEntry, Employee, EmployeeStatus, WorkArrangement } from '@people-flow/shared';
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
  // Unfiltered, unpaginated — for the Manager dropdown on the Add/Edit form,
  // which needs every employee to pick from, not a filtered page of 7.
  async listAll(organizationId: string): Promise<Employee[]> {
    await delay(150);
    return db.getEmployees(organizationId);
  },
  async create(
    input: Omit<Employee, 'id'>,
    actorName: string
  ): Promise<{ employee: Employee; activityEntry: ActivityLogEntry }> {
    await delay();
    return db.createEmployee(input, actorName);
  },
  async getById(organizationId: string, id: string): Promise<Employee> {
    await delay(150);
    const employee = db.getEmployeeById(organizationId, id);
    if (!employee) throw new Error('Employee not found.');
    return employee;
  },
  async update(id: string, patch: Partial<Employee>): Promise<Employee | undefined> {
    await delay();
    return db.updateEmployee(id, patch);
  },
  async deactivate(id: string, actorName: string): Promise<{ employee: Employee; activityEntry: ActivityLogEntry }> {
    await delay();
    const result = db.deactivateEmployee(id, actorName);
    if (!result) throw new Error('Employee not found.');
    return result;
  },
  async sendInvite(id: string, actorName: string): Promise<{ activityEntry: ActivityLogEntry }> {
    await delay();
    const result = db.sendEmployeeInvite(id, actorName);
    if (!result) throw new Error('Employee not found.');
    return result;
  },
};
