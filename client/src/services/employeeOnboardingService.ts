import type { EmployeeOnboardingTask } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';

// Mock implementation of docs/api-contract.md's Employee Onboarding Tasks
// section — the Employee Profile's Onboarding tab (a post-hire checklist,
// distinct from onboardingService's org signup wizard).

export const employeeOnboardingService = {
  async listTasks(employeeId: string): Promise<EmployeeOnboardingTask[]> {
    await delay(150);
    return db.getEmployeeOnboardingTasks(employeeId);
  },
  async setTaskCompleted(taskId: string, completed: boolean): Promise<EmployeeOnboardingTask> {
    await delay(200);
    const task = db.setOnboardingTaskCompleted(taskId, completed);
    if (!task) throw new Error('Onboarding task not found.');
    return task;
  },
};
