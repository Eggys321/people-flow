// Shared types used by both client/ (mock data + future API calls) and server/
// (Express routes + Mongoose). Keep these in sync with docs/erd.md and
// docs/api-contract.md — update here first, then the docs, then the code.

export type Role = 'owner' | 'hr_admin' | 'employee';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  organizationId: string | null;
  emailVerified: boolean;
}

export type Plan = 'starter' | 'growth' | 'business';

// Single source of truth for plan pricing (NGN) — used by the client to display
// prices and by the server to compute the exact amount to charge via Paystack.
// Never let the client send an amount; the server looks it up from here.
export const PLAN_PRICES_NGN: Record<Plan, number> = {
  starter: 15000,
  growth: 45000,
  business: 120000,
};

// Single source of truth for plan capacity — used by the onboarding Plan step
// (to show/disable plans) and the Team step (to cap HR admin invites). Once
// server/ is real, these same limits must be re-checked there too (see
// "client guards are UX, not a boundary" in CLAUDE.md) — a client that invites
// 2 HR admins on a 1-admin plan by calling the API directly must still be
// rejected server-side.
export interface PlanLimits {
  maxEmployees: number;
  maxHrAdmins: number;
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  starter: { maxEmployees: 10, maxHrAdmins: 1 },
  growth: { maxEmployees: 50, maxHrAdmins: 3 },
  business: { maxEmployees: 200, maxHrAdmins: 999 }, // "unlimited admins" — no real plan will hit this
};

export interface Organization {
  id: string;
  name: string;
  industry: string;
  logoUrl?: string;
  location: string;
  companySize: string;
  plan: Plan;
  ownerId: string;
}

export interface Invite {
  email: string;
  role: Role;
}

export interface OnboardingDraft {
  userId: string;
  step: 1 | 2 | 3 | 4;
  name?: string;
  industry?: string;
  logoUrl?: string;
  location?: string;
  companySize?: string;
  plan?: Plan;
  invites?: Invite[];
  // Reference of the most recent verified Paystack transaction for this draft.
  // Used to auto-refund a prior plan's payment when the user switches plans
  // before completing onboarding (see PlanStep's completeAfterPaymentMutation)
  // — without this there's no way to know what to refund.
  lastPaymentReference?: string;
}

export interface AuthSession {
  user: User;
  token: string;
}

export interface Department {
  id: string;
  organizationId: string;
  name: string;
  managerId?: string;
  // Seeded aggregate, like DashboardStats below — no full Employee roster per
  // department exists yet (that's the Departments screen's job), so this isn't
  // derived from a real headcount.
  memberCount: number;
}

// 'on_leave' is a literal status for now, set/cleared directly (e.g. via the
// Edit form), not yet derived from LeaveRequest dates — there's no seeded
// LeaveRequest collection yet for it to derive from. Once the profile's Leave
// tab is built with real LeaveRequest records, this should become computed
// (status === 'active' AND an approved request spans today) instead of a
// manually-toggled field, so the two can't drift out of sync.
export type EmployeeStatus = 'invited' | 'active' | 'on_leave' | 'suspended' | 'exited';
export type WorkArrangement = 'onsite' | 'hybrid' | 'remote';

export interface Employee {
  id: string;
  organizationId: string;
  userId?: string;
  firstName: string;
  lastName: string;
  email: string; // work email
  personalEmail?: string;
  phone?: string;
  photoUrl?: string;
  departmentId: string;
  managerId?: string; // another Employee's id
  title: string;
  workArrangement: WorkArrangement;
  // Unset while status is 'invited' — they haven't actually started yet.
  startDate?: string; // ISO date
  status: EmployeeStatus;
  // Kept private to HR admins per the Add/Edit employee form — never shown on
  // the general directory/profile overview to other employees.
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelationship?: string;
  homeAddress?: string;
}

export type LeaveType = 'annual' | 'sick' | 'compassionate' | 'unpaid';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: string;
  organizationId: string;
  employeeId: string;
  type: LeaveType;
  startDate: string; // ISO date
  endDate: string; // ISO date
  reason: string;
  status: LeaveStatus;
}

// Fixed per-org policy for now (not yet admin-configurable) — the Leave
// tab's "Used / Total" cards. "Used" is never stored: it's the sum of the
// day-spans of this employee's APPROVED LeaveRequests of that type, so it
// can't drift from the request history itself.
export const LEAVE_TYPE_ALLOCATION_DAYS: Record<LeaveType, number> = {
  annual: 21,
  sick: 10,
  compassionate: 5,
  unpaid: 12,
};

export type DocumentType = 'contract' | 'legal_agreement' | 'identification' | 'tax_form' | 'other';

export type DocumentStatus = 'requested' | 'uploaded';

// The Employee Profile's Documents tab — HR records/forms attached to one
// employee. No real file storage yet (see EmployeeFormPage's photo upload
// comment for the same caveat) — `fileUrl` is a local object URL when the
// file was just added this session, unset for seeded demo rows.
// `status: 'requested'` is an admin ask (via the Request Document modal)
// that's still waiting on the employee. `fileName`/`fileUrl` may already be
// set on a 'requested' row when HR attached a blank form for the employee
// to sign and return — `uploadedAt` stays unset until that happens and the
// row flips to 'uploaded'.
export interface EmployeeDocument {
  id: string;
  organizationId: string;
  employeeId: string;
  name: string; // e.g. "Employment Contract"
  type: DocumentType;
  status: DocumentStatus;
  fileName?: string; // e.g. "Signed_Contract_Daniel_Okoro.pdf"
  fileUrl?: string;
  requestedAt: string; // ISO date — when the request/upload was created
  uploadedAt?: string; // ISO date — set once status is 'uploaded'
}

// The Employee Profile's Onboarding tab — distinct from OnboardingDraft
// above (that's the org signup wizard); this is a per-employee checklist
// after they're hired. `documentType`, when set, cross-references an
// EmployeeDocument.type so the checklist item can show which stored document
// satisfies it.
export interface EmployeeOnboardingTask {
  id: string;
  organizationId: string;
  employeeId: string;
  label: string;
  dueDate: string; // ISO date
  completed: boolean;
  required: boolean;
  documentType?: DocumentType;
}

// Dashboard home screen — owner/hr_admin only (see docs/api-contract.md's
// Dashboard section and RouteGuards.tsx). One record per organization.
export interface DashboardStats {
  organizationId: string;
  totalEmployees: number;
  newEmployeesThisMonth: number;
  activeEmployees: number;
  openVacancies: number;
  vacanciesPublishedToday: number;
  applicationsInPipeline: number;
  pendingLeaveRequests: number;
  onLeaveNow: number;
}

export type ActivityCategory =
  | 'employees'
  | 'recruitment'
  | 'leave'
  | 'billing'
  | 'payroll'
  | 'onboarding'
  | 'announcement';
export type ActivityStatusTag = 'created' | 'pending' | 'review' | 'paid';

// Doubles as the Notifications panel's source: same org-wide event stream,
// just also tracked per-entry as read/unread for that surface. The Dashboard's
// Recent Activity panel ignores `read` entirely.
export interface ActivityLogEntry {
  id: string;
  organizationId: string;
  category: ActivityCategory;
  title: string;
  detail?: string; // secondary line, e.g. "Annual leave · 3 days" or "moved to Screening"
  actorName?: string; // renders as "by {actorName}" in the meta line when present
  statusTag?: ActivityStatusTag;
  amountNgn?: number;
  read: boolean;
  createdAt: string; // ISO timestamp
}

// Minimal demo records backing the global search dropdown — a handful of
// named entries, not the full org (totals live in DashboardStats). The real
// Jobs/Applications screens (and their full collections) are a future build.
export interface Job {
  id: string;
  organizationId: string;
  title: string;
  departmentId?: string;
  applicantCount: number;
}

export interface Application {
  id: string;
  organizationId: string;
  candidateName: string;
  jobId: string;
  jobTitle: string; // denormalized to avoid a join for the search dropdown
}

// Audience is either every employee ('all') or a single Department's id —
// no saved/recurring announcements yet, just a one-off broadcast per send.
export type AnnouncementAudience = 'all' | string;

export interface Announcement {
  id: string;
  organizationId: string;
  title: string;
  message: string;
  audience: AnnouncementAudience;
  createdBy: string; // User id
  actorName: string; // denormalized, same reasoning as Application.jobTitle
  createdAt: string; // ISO timestamp
}
