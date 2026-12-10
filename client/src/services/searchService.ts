import type { Application, Department, Employee, Job } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';

// Mock implementation of docs/api-contract.md's Search section.

export interface SearchResults {
  employees: Employee[];
  departments: Department[];
  jobs: Job[];
  applications: Application[];
}

const MAX_PER_CATEGORY = 3;

function matches(query: string, ...fields: (string | undefined)[]) {
  return fields.some((field) => field?.toLowerCase().includes(query));
}

export const searchService = {
  async search(organizationId: string, query: string): Promise<SearchResults> {
    await delay(150);
    const q = query.trim().toLowerCase();
    if (!q) return { employees: [], departments: [], jobs: [], applications: [] };

    const employees = db
      .getEmployees(organizationId)
      .filter((e) => matches(q, `${e.firstName} ${e.lastName}`, e.email, e.title))
      .slice(0, MAX_PER_CATEGORY);
    const departments = db
      .getDepartments(organizationId)
      .filter((d) => matches(q, d.name))
      .slice(0, MAX_PER_CATEGORY);
    const jobs = db
      .getJobs(organizationId)
      .filter((j) => matches(q, j.title))
      .slice(0, MAX_PER_CATEGORY);
    const applications = db
      .getApplications(organizationId)
      .filter((a) => matches(q, a.candidateName, a.jobTitle))
      .slice(0, MAX_PER_CATEGORY);

    return { employees, departments, jobs, applications };
  },
};
