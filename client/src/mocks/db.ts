import type {
  ActivityLogEntry,
  Announcement,
  AnnouncementAudience,
  Application,
  DashboardStats,
  Department,
  DocumentType,
  Employee,
  EmployeeDocument,
  EmployeeOnboardingTask,
  EmployeeStatus,
  Invite,
  Job,
  LeaveRequest,
  OnboardingDraft,
  Organization,
  Plan,
  User,
  WorkArrangement,
} from '@people-flow/shared';

// Mock "backend" persisted in localStorage so state survives page reloads.
// Mirrors docs/erd.md collections. When server/ is built, this file (and only
// this file + services/) gets replaced — nothing in components/pages changes.

interface StoredUser extends User {
  password: string; // plain text — this is a mock DB, never do this for real
}

interface PendingSignup {
  id: string;
  fullName: string;
  email: string;
  password: string;
  code: string;
}

interface MockDb {
  users: StoredUser[];
  pendingSignups: PendingSignup[];
  organizations: Organization[];
  onboardingDrafts: Record<string, OnboardingDraft>;
  dashboardStats: Record<string, DashboardStats>; // keyed by organizationId
  activityLog: ActivityLogEntry[];
  departments: Department[];
  employees: Employee[]; // a handful of named demo records, not the full 142 — see DashboardStats
  jobs: Job[];
  applications: Application[];
  announcements: Announcement[];
  employeeDocuments: EmployeeDocument[];
  leaveRequests: LeaveRequest[];
  employeeOnboardingTasks: EmployeeOnboardingTask[];
}

const DB_KEY = 'peopleflow_mock_db';

// Seeded demo accounts, one per role — shown under the login form so the app
// can be tested as each role without going through signup each time.
export const DEMO_ACCOUNTS = [
  { email: 'grace@example.com', password: 'password123', role: 'owner' as const, label: 'Owner' },
  { email: 'daniel@example.com', password: 'password123', role: 'hr_admin' as const, label: 'HR Admin' },
  { email: 'amara@example.com', password: 'password123', role: 'employee' as const, label: 'Employee' },
];

// Dashboard stats are a seeded aggregate (no full Employee/Job/Application
// collections exist yet — those are out of scope until their own screens are
// built), scoped to the seed org so the dashboard has real-looking numbers.
function seedDashboardStats(organizationId: string): DashboardStats {
  return {
    organizationId,
    totalEmployees: 142,
    newEmployeesThisMonth: 6,
    activeEmployees: 128,
    openVacancies: 6,
    vacanciesPublishedToday: 2,
    applicationsInPipeline: 23,
    pendingLeaveRequests: 4,
    onLeaveNow: 3,
  };
}

// Fixed offsets from "now" at seed time — ages naturally like a real seeded
// record would, rather than being re-pinned to "2m ago" on every reload.
function seedActivityLog(organizationId: string): ActivityLogEntry[] {
  const now = Date.now();
  const minutesAgo = (m: number) => new Date(now - m * 60_000).toISOString();
  const hoursAgo = (h: number) => new Date(now - h * 60 * 60_000).toISOString();
  return [
    {
      id: 'activity_seed_1',
      organizationId,
      category: 'employees',
      title: 'Daniel Okoro was added as an employee',
      actorName: 'Grace Eze',
      statusTag: 'created',
      read: false,
      createdAt: minutesAgo(2),
    },
    {
      id: 'activity_seed_2',
      organizationId,
      category: 'leave',
      title: 'Leave request from Amara Nwosu',
      detail: 'Annual leave · 3 days',
      statusTag: 'pending',
      read: false,
      createdAt: minutesAgo(15),
    },
    {
      id: 'activity_seed_3',
      organizationId,
      category: 'recruitment',
      title: 'New application for Frontend Engineer',
      detail: 'moved to Screening',
      statusTag: 'review',
      read: true,
      createdAt: hoursAgo(1),
    },
    {
      id: 'activity_seed_4',
      organizationId,
      category: 'billing',
      title: 'Subscription payment confirmed',
      detail: 'Growth plan',
      statusTag: 'paid',
      amountNgn: 45000,
      read: true,
      createdAt: hoursAgo(3),
    },
    {
      id: 'activity_seed_5',
      organizationId,
      category: 'payroll',
      title: 'Payroll processing complete',
      detail: 'January cycle',
      read: true,
      createdAt: hoursAgo(5),
    },
    {
      id: 'activity_seed_6',
      organizationId,
      category: 'onboarding',
      title: 'Onboarding checklist updated',
      detail: '8 tasks remaining',
      read: false,
      createdAt: hoursAgo(24),
    },
  ];
}

// Fixed set of departments with their plausible job titles — the Employees
// screen needs real variety across all 5 (Engineering/Marketing/Sales/Finance/
// Operations all appear in the design), not just the original two.
const DEPARTMENT_SEEDS = [
  { id: 'dept_seed_engineering', name: 'Engineering', titles: ['Frontend Engineer', 'Backend Engineer', 'DevOps Engineer', 'QA Engineer', 'Engineering Manager'] },
  { id: 'dept_seed_marketing', name: 'Marketing', titles: ['Content Lead', 'Marketing Associate', 'SEO Specialist', 'Brand Manager'] },
  { id: 'dept_seed_sales', name: 'Sales', titles: ['Account Executive', 'Sales Rep', 'Sales Manager', 'Business Development Rep'] },
  { id: 'dept_seed_finance', name: 'Finance', titles: ['Financial Analyst', 'Accountant', 'Finance Manager', 'Payroll Specialist'] },
  { id: 'dept_seed_operations', name: 'Operations', titles: ['Operations Manager', 'Operations Analyst', 'Office Manager', 'Logistics Coordinator'] },
] as const;

// memberCount is a real count of seedEmployees' output, not a magic number —
// departments must be seeded AFTER employees so this stays accurate.
function seedDepartments(organizationId: string, employees: Employee[]): Department[] {
  return DEPARTMENT_SEEDS.map((dept) => ({
    id: dept.id,
    organizationId,
    name: dept.name,
    memberCount: employees.filter((e) => e.departmentId === dept.id).length,
  }));
}

const SEEDED_EMPLOYEE_COUNT = 142; // matches the Employees screen design's "Showing 1-7 of 142"

// Deterministic (no Math.random) so the roster is reproducible across reloads
// and in tests — only the relative start dates drift slightly with "now",
// same as seedActivityLog's minutesAgo/hoursAgo pattern elsewhere in this file.
const GENERATED_FIRST_NAMES = [
  'Ngozi', 'Emeka', 'Blessing', 'Ifeanyi', 'Adaeze', 'Obinna', 'Chiamaka', 'Uche', 'Oluwaseun', 'Folake',
  'Ayotunde', 'Chinonso', 'Yewande', 'Kunle', 'Ebere', 'Chukwuemeka', 'Temitope', 'Nneka', 'Abiola', 'Chinedu',
  'Halima', 'Ibrahim', 'Aisha', 'Musa', 'Yusuf', 'Hauwa', 'Suleiman', 'Zara', 'Garba', 'Amina',
  'Bode', 'Funke', 'Segun', 'Morayo', 'Dapo', 'Nkechi', 'Victor', 'Patience', 'Emmanuel', 'Grace',
];
const GENERATED_LAST_NAMES = [
  'Adeyinka', 'Okafor', 'Balogun', 'Okoye', 'Adebayo', 'Chukwu', 'Mohammed', 'Olawale',
  'Nwachukwu', 'Afolabi', 'Usman', 'Lawal', 'Ogunleye', 'Abubakar', 'Onyekwere', 'Ajayi', 'Danjuma',
  'Oyelaran', 'Udo', 'Nwankwo', 'Akintola', 'Ogbonna', 'Sani', 'Adesanya', 'Ekwueme', 'Oyelowo',
];
// 70% active / 10% on_leave / 10% invited / 5% suspended / 5% exited.
const STATUS_CYCLE: EmployeeStatus[] = [
  'active', 'active', 'active', 'active', 'active', 'active', 'active', 'active', 'active', 'active',
  'active', 'active', 'active', 'active', 'on_leave', 'on_leave', 'invited', 'invited', 'suspended', 'exited',
];
const ARRANGEMENT_CYCLE: WorkArrangement[] = ['hybrid', 'remote', 'onsite'];

function seededStartDate(index: number): string {
  const daysAgo = 30 + ((index * 37) % (365 * 3));
  return new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);
}

// The first 7 are hand-written to match the Employees screen design exactly
// (names, department, title, status, arrangement, start date) — the ones the
// user actually sees and tests against on page 1. Daniel/Amara keep their
// existing demo-login emails (unchanged, since those are real credentials
// shown under the login form) rather than following the generated pattern.
// The remaining 135 are generated to realistically fill out pagination/
// filtering, not individually art-directed.
function seedEmployees(organizationId: string): Employee[] {
  const explicit: Employee[] = [
    {
      id: 'emp_seed_daniel',
      organizationId,
      userId: 'user_seed_daniel',
      firstName: 'Daniel',
      lastName: 'Okoro',
      email: 'daniel@example.com',
      personalEmail: 'daniel.okoro@gmail.com',
      phone: '+234 803 123 4567',
      departmentId: 'dept_seed_engineering',
      managerId: 'emp_seed_tunde',
      title: 'Frontend Engineer',
      workArrangement: 'hybrid',
      startDate: '2025-02-12',
      status: 'active',
      emergencyContactName: 'Ngozi Okoro',
      emergencyContactPhone: '+234 806 987 6543',
      emergencyContactRelationship: 'Sister',
      homeAddress: '14 Adeola Odeku St, Victoria Island, Lagos',
    },
    {
      id: 'emp_seed_amara',
      organizationId,
      userId: 'user_seed_amara',
      firstName: 'Amara',
      lastName: 'Nwosu',
      email: 'amara@example.com',
      departmentId: 'dept_seed_marketing',
      title: 'Content Lead',
      workArrangement: 'remote',
      startDate: '2024-11-03',
      status: 'on_leave',
    },
    {
      id: 'emp_seed_chidi',
      organizationId,
      firstName: 'Chidi',
      lastName: 'Eze',
      email: 'chidi.e@example.com',
      departmentId: 'dept_seed_sales',
      title: 'Account Executive',
      workArrangement: 'onsite',
      startDate: '2025-01-21',
      status: 'active',
    },
    {
      id: 'emp_seed_fatima',
      organizationId,
      firstName: 'Fatima',
      lastName: 'Bello',
      email: 'fatima.b@example.com',
      departmentId: 'dept_seed_finance',
      title: 'Financial Analyst',
      workArrangement: 'hybrid',
      status: 'invited', // no startDate yet — hasn't started
    },
    {
      id: 'emp_seed_tunde',
      organizationId,
      firstName: 'Tunde',
      lastName: 'Adeyemi',
      email: 'tunde.a@example.com',
      departmentId: 'dept_seed_engineering',
      title: 'Backend Engineer',
      workArrangement: 'remote',
      startDate: '2024-09-08',
      status: 'active',
    },
    {
      id: 'emp_seed_zainab',
      organizationId,
      firstName: 'Zainab',
      lastName: 'Musa',
      email: 'zainab.m@example.com',
      departmentId: 'dept_seed_operations',
      title: 'Operations Manager',
      workArrangement: 'onsite',
      startDate: '2024-05-15',
      status: 'suspended',
    },
    {
      id: 'emp_seed_kelechi',
      organizationId,
      firstName: 'Kelechi',
      lastName: 'Obi',
      email: 'kelechi.o@example.com',
      departmentId: 'dept_seed_sales',
      title: 'Sales Rep',
      workArrangement: 'hybrid',
      startDate: '2023-06-30',
      status: 'exited',
    },
  ];

  const generated: Employee[] = [];
  for (let i = explicit.length; i < SEEDED_EMPLOYEE_COUNT; i++) {
    const dept = DEPARTMENT_SEEDS[i % DEPARTMENT_SEEDS.length];
    const title = dept.titles[i % dept.titles.length];
    const status = STATUS_CYCLE[i % STATUS_CYCLE.length];
    const workArrangement = ARRANGEMENT_CYCLE[i % ARRANGEMENT_CYCLE.length];
    const firstName = GENERATED_FIRST_NAMES[i % GENERATED_FIRST_NAMES.length];
    const lastName = GENERATED_LAST_NAMES[i % GENERATED_LAST_NAMES.length];
    generated.push({
      id: `emp_seed_${i}`,
      organizationId,
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.charAt(0).toLowerCase()}${i}@example.com`,
      departmentId: dept.id,
      title,
      workArrangement,
      startDate: status === 'invited' ? undefined : seededStartDate(i),
      status,
    });
  }

  return [...explicit, ...generated];
}

// Demo set for search — not a full Jobs module (see DashboardStats.openVacancies).
function seedJobs(organizationId: string): Job[] {
  return [
    {
      id: 'job_seed_frontend',
      organizationId,
      title: 'Frontend Engineer',
      departmentId: 'dept_seed_engineering',
      applicantCount: 3,
    },
    {
      id: 'job_seed_product_designer',
      organizationId,
      title: 'Product Designer',
      departmentId: 'dept_seed_marketing',
      applicantCount: 5,
    },
  ];
}

// Demo set for search — not a full Applications module (see DashboardStats.applicationsInPipeline).
function seedApplications(organizationId: string): Application[] {
  return [
    {
      id: 'app_seed_john',
      organizationId,
      candidateName: 'John Adeyemi',
      jobId: 'job_seed_frontend',
      jobTitle: 'Frontend Engineer',
    },
    {
      id: 'app_seed_sarah',
      organizationId,
      candidateName: 'Sarah Obi',
      jobId: 'job_seed_product_designer',
      jobTitle: 'Product Designer',
    },
  ];
}

// Full Employee Profile sub-data (documents/leave/onboarding checklist) is
// only seeded for the one named demo employee with a real account
// (emp_seed_daniel) — every other employee's profile tabs legitimately show
// their empty states, same "named demo records get full data, generated
// ones don't" split already used for seedEmployees itself.
function seedEmployeeDocuments(organizationId: string, employeeId: string): EmployeeDocument[] {
  return [
    {
      id: 'doc_seed_contract',
      organizationId,
      employeeId,
      name: 'Employment Contract',
      fileName: 'Signed_Contract_Daniel_Okoro.pdf',
      type: 'contract',
      status: 'uploaded',
      requestedAt: '2025-02-12',
      uploadedAt: '2025-02-12',
    },
    {
      id: 'doc_seed_nda',
      organizationId,
      employeeId,
      name: 'NDA',
      fileName: 'Non_Disclosure_Agreement.pdf',
      type: 'legal_agreement',
      status: 'uploaded',
      requestedAt: '2025-02-12',
      uploadedAt: '2025-02-12',
    },
    {
      id: 'doc_seed_id',
      organizationId,
      employeeId,
      name: 'ID Verification',
      fileName: 'International_Passport_Scan.pdf',
      type: 'identification',
      status: 'uploaded',
      requestedAt: '2025-02-13',
      uploadedAt: '2025-02-13',
    },
    {
      id: 'doc_seed_tax',
      organizationId,
      employeeId,
      name: 'Tax Form W-2',
      fileName: 'Tax_Form_W2_2025.pdf',
      type: 'tax_form',
      status: 'uploaded',
      requestedAt: '2025-03-02',
      uploadedAt: '2025-03-02',
    },
  ];
}

function seedLeaveRequests(organizationId: string, employeeId: string): LeaveRequest[] {
  return [
    {
      id: 'leave_seed_1',
      organizationId,
      employeeId,
      type: 'annual',
      startDate: '2025-12-15',
      endDate: '2025-12-22',
      reason: 'Family holiday trip',
      status: 'approved',
    },
    {
      id: 'leave_seed_2',
      organizationId,
      employeeId,
      type: 'sick',
      startDate: '2026-02-02',
      endDate: '2026-02-04',
      reason: 'Dental surgery appointment',
      status: 'approved',
    },
    {
      id: 'leave_seed_3',
      organizationId,
      employeeId,
      type: 'compassionate',
      startDate: '2026-03-10',
      endDate: '2026-03-15',
      reason: 'Bereavement in immediate family',
      status: 'approved',
    },
    {
      id: 'leave_seed_4',
      organizationId,
      employeeId,
      type: 'annual',
      startDate: '2026-04-28',
      endDate: '2026-05-05',
      reason: 'Personal wellness breaks',
      status: 'pending',
    },
    {
      id: 'leave_seed_5',
      organizationId,
      employeeId,
      type: 'sick',
      startDate: '2026-06-15',
      endDate: '2026-06-16',
      reason: 'Routine general physical wellness check',
      status: 'rejected',
    },
  ];
}

function seedEmployeeOnboardingTasks(organizationId: string, employeeId: string): EmployeeOnboardingTask[] {
  const tasks: [string, string, boolean, boolean, DocumentType | undefined][] = [
    ['Sign employment contract', '2025-02-15', true, false, 'contract'],
    ['Complete tax forms', '2025-02-15', true, false, 'tax_form'],
    ['Set up email account', '2025-02-16', true, false, undefined],
    ['Attend orientation', '2025-02-16', true, false, undefined],
    ['Complete security training', '2025-02-17', true, false, undefined],
    ['Submit ID verification', '2025-02-17', true, false, 'identification'],
    ['Set up direct deposit', '2025-02-18', true, false, undefined],
    ['Review employee handbook', '2025-02-18', true, false, undefined],
    ['Meet team lead', '2025-02-20', false, true, undefined],
    ['Set up workstation', '2025-02-22', false, false, undefined],
    ['Complete benefits enrollment', '2025-02-25', false, true, undefined],
    ['First week check-in', '2025-03-01', false, false, undefined],
  ];
  return tasks.map(([label, dueDate, completed, required, documentType], i) => ({
    id: `onboarding_task_seed_${i}`,
    organizationId,
    employeeId,
    label,
    dueDate,
    completed,
    required,
    documentType,
  }));
}

function seedDb(): MockDb {
  const ownerId = 'user_seed_grace';
  const orgId = 'org_seed_tech_studio';
  const employees = seedEmployees(orgId);
  return {
    users: [
      {
        id: ownerId,
        fullName: 'Grace Eze',
        email: 'grace@example.com',
        password: 'password123',
        role: 'owner',
        organizationId: orgId,
        emailVerified: true,
      },
      {
        id: 'user_seed_daniel',
        fullName: 'Daniel Okoro',
        email: 'daniel@example.com',
        password: 'password123',
        role: 'hr_admin',
        organizationId: orgId,
        emailVerified: true,
      },
      {
        id: 'user_seed_amara',
        fullName: 'Amara Nwosu',
        email: 'amara@example.com',
        password: 'password123',
        role: 'employee',
        organizationId: orgId,
        emailVerified: true,
      },
    ],
    pendingSignups: [],
    organizations: [
      {
        id: orgId,
        name: 'Tech Studio',
        industry: 'Technology',
        location: 'Lagos, Nigeria',
        companySize: '11-50',
        plan: 'growth',
        ownerId,
      },
    ],
    onboardingDrafts: {},
    dashboardStats: { [orgId]: seedDashboardStats(orgId) },
    activityLog: seedActivityLog(orgId),
    departments: seedDepartments(orgId, employees),
    employees,
    jobs: seedJobs(orgId),
    applications: seedApplications(orgId),
    announcements: [],
    employeeDocuments: seedEmployeeDocuments(orgId, 'emp_seed_daniel'),
    leaveRequests: seedLeaveRequests(orgId, 'emp_seed_daniel'),
    employeeOnboardingTasks: seedEmployeeOnboardingTasks(orgId, 'emp_seed_daniel'),
  };
}

function readDb(): MockDb {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const seeded = seedDb();
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
  const database = JSON.parse(raw) as MockDb;
  // Self-heal: a browser that already has a mock db from an earlier version of
  // the seed data (e.g. an old demo email) gets it UPSERTED here — added if
  // missing, overwritten if present but stale — so DEMO_ACCOUNTS always matches
  // what's actually stored. Safe because these are fixed demo accounts, never
  // edited by the app itself; real user-created data (signups, drafts) is untouched.
  const fresh = seedDb();
  let changed = false;
  for (const seedUser of fresh.users) {
    const index = database.users.findIndex((u) => u.id === seedUser.id);
    if (index === -1) {
      database.users.push(seedUser);
      changed = true;
    } else if (JSON.stringify(database.users[index]) !== JSON.stringify(seedUser)) {
      database.users[index] = seedUser;
      changed = true;
    }
  }
  for (const seedOrg of fresh.organizations) {
    const index = database.organizations.findIndex((o) => o.id === seedOrg.id);
    if (index === -1) {
      database.organizations.push(seedOrg);
      changed = true;
    } else if (JSON.stringify(database.organizations[index]) !== JSON.stringify(seedOrg)) {
      database.organizations[index] = seedOrg;
      changed = true;
    }
  }
  // Same one-time backfill, but for dashboardStats/activityLog: these aren't
  // fixed/re-synced like users and organizations (real actions will append to
  // activityLog later), so only fill them in if genuinely absent — never
  // overwrite existing entries.
  const seedOrgId = fresh.organizations[0].id;
  if (!database.dashboardStats) {
    database.dashboardStats = fresh.dashboardStats;
    changed = true;
  } else if (!database.dashboardStats[seedOrgId]) {
    database.dashboardStats[seedOrgId] = fresh.dashboardStats[seedOrgId];
    changed = true;
  }
  if (!database.activityLog) {
    database.activityLog = fresh.activityLog;
    changed = true;
  }
  if (!database.departments) {
    database.departments = fresh.departments;
    changed = true;
  } else {
    for (const seedDept of fresh.departments) {
      if (!database.departments.some((d) => d.id === seedDept.id)) {
        database.departments.push(seedDept);
        changed = true;
      }
    }
  }
  // Employees are now user-editable (the Add/Edit Employee form), so unlike
  // users/organizations above this can never overwrite an existing record
  // wholesale — that would silently revert a real edit on the next read.
  // Missing seed records are added; a seed record that already exists only
  // gets its individually-missing fields backfilled (e.g. a browser with an
  // older Daniel Okoro record gains personalEmail/phone/etc. without
  // touching any field that's already set, edited or not).
  if (!database.employees) {
    database.employees = fresh.employees;
    changed = true;
  } else {
    for (const seedEmp of fresh.employees) {
      const existing = database.employees.find((e) => e.id === seedEmp.id);
      if (!existing) {
        database.employees.push(seedEmp);
        changed = true;
        continue;
      }
      for (const key of Object.keys(seedEmp) as (keyof Employee)[]) {
        if (existing[key] === undefined && seedEmp[key] !== undefined) {
          (existing as unknown as Record<string, unknown>)[key] = seedEmp[key];
          changed = true;
        }
      }
    }
  }
  if (!database.jobs) {
    database.jobs = fresh.jobs;
    changed = true;
  }
  if (!database.applications) {
    database.applications = fresh.applications;
    changed = true;
  }
  if (!database.announcements) {
    database.announcements = fresh.announcements;
    changed = true;
  }
  if (!database.employeeDocuments) {
    database.employeeDocuments = fresh.employeeDocuments;
    changed = true;
  } else {
    // Documents stored before `status`/`requestedAt` existed are from direct
    // uploads, so they're all 'uploaded' — backfill rather than overwrite,
    // same reasoning as employees above (this collection is user-editable).
    for (const doc of database.employeeDocuments as (EmployeeDocument & { status?: string })[]) {
      if (!doc.status) {
        doc.status = 'uploaded';
        changed = true;
      }
      if (!doc.requestedAt) {
        doc.requestedAt = doc.uploadedAt ?? new Date().toISOString();
        changed = true;
      }
    }
  }
  if (!database.leaveRequests) {
    database.leaveRequests = fresh.leaveRequests;
    changed = true;
  }
  if (!database.employeeOnboardingTasks) {
    database.employeeOnboardingTasks = fresh.employeeOnboardingTasks;
    changed = true;
  }

  if (changed) writeDb(database);
  return database;
}

function writeDb(db: MockDb) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export function genId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function genCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export const db = {
  findUserByEmail(email: string): StoredUser | undefined {
    return readDb().users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },
  findUserById(id: string): StoredUser | undefined {
    return readDb().users.find((u) => u.id === id);
  },
  findOrganizationById(id: string): Organization | undefined {
    return readDb().organizations.find((o) => o.id === id);
  },
  createPendingSignup(fullName: string, email: string, password: string): PendingSignup {
    const database = readDb();
    const pending: PendingSignup = { id: genId('pending'), fullName, email, password, code: genCode() };
    database.pendingSignups.push(pending);
    writeDb(database);
    return pending;
  },
  findPendingSignup(id: string): PendingSignup | undefined {
    return readDb().pendingSignups.find((p) => p.id === id);
  },
  regenerateCode(pendingId: string): PendingSignup | undefined {
    const database = readDb();
    const pending = database.pendingSignups.find((p) => p.id === pendingId);
    if (!pending) return undefined;
    pending.code = genCode();
    writeDb(database);
    return pending;
  },
  completeSignup(pendingId: string): StoredUser | undefined {
    const database = readDb();
    const pending = database.pendingSignups.find((p) => p.id === pendingId);
    if (!pending) return undefined;
    const user: StoredUser = {
      id: genId('user'),
      fullName: pending.fullName,
      email: pending.email,
      password: pending.password,
      role: 'owner',
      organizationId: null,
      emailVerified: true,
    };
    database.users.push(user);
    database.pendingSignups = database.pendingSignups.filter((p) => p.id !== pendingId);
    writeDb(database);
    return user;
  },
  getDraft(userId: string): OnboardingDraft {
    const database = readDb();
    return database.onboardingDrafts[userId] ?? { userId, step: 1 };
  },
  updateDraft(userId: string, patch: Partial<OnboardingDraft>): OnboardingDraft {
    const database = readDb();
    const current = database.onboardingDrafts[userId] ?? { userId, step: 1 };
    const updated = { ...current, ...patch };
    database.onboardingDrafts[userId] = updated;
    writeDb(database);
    return updated;
  },
  completeOnboarding(userId: string): Organization {
    const database = readDb();
    const draft = database.onboardingDrafts[userId];
    if (!draft) throw new Error('No onboarding draft found for user');
    const org: Organization = {
      id: genId('org'),
      name: draft.name ?? 'Untitled Organisation',
      industry: draft.industry ?? '',
      logoUrl: draft.logoUrl,
      location: draft.location ?? '',
      companySize: draft.companySize ?? '',
      plan: (draft.plan ?? 'starter') as Plan,
      ownerId: userId,
    };
    database.organizations.push(org);
    const user = database.users.find((u) => u.id === userId);
    if (user) user.organizationId = org.id;
    delete database.onboardingDrafts[userId];
    writeDb(database);
    return org;
  },
  getDashboardStats(organizationId: string): DashboardStats {
    const database = readDb();
    return (
      database.dashboardStats[organizationId] ?? {
        organizationId,
        totalEmployees: 0,
        newEmployeesThisMonth: 0,
        activeEmployees: 0,
        openVacancies: 0,
        vacanciesPublishedToday: 0,
        applicationsInPipeline: 0,
        pendingLeaveRequests: 0,
        onLeaveNow: 0,
      }
    );
  },
  getRecentActivity(organizationId: string): ActivityLogEntry[] {
    return readDb()
      .activityLog.filter((entry) => entry.organizationId === organizationId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  markAllActivityRead(organizationId: string): ActivityLogEntry[] {
    const database = readDb();
    for (const entry of database.activityLog) {
      if (entry.organizationId === organizationId) entry.read = true;
    }
    writeDb(database);
    return db.getRecentActivity(organizationId);
  },
  getDepartments(organizationId: string): Department[] {
    const database = readDb();
    const employees = database.employees.filter((e) => e.organizationId === organizationId);
    // memberCount is computed live (not stored) so it never drifts out of
    // sync once employees can actually be added/moved/deactivated — same
    // formula seedDepartments used once, just re-run on every read.
    return database.departments
      .filter((dept) => dept.organizationId === organizationId)
      .map((dept) => ({ ...dept, memberCount: employees.filter((e) => e.departmentId === dept.id).length }));
  },
  getEmployees(organizationId: string): Employee[] {
    return readDb().employees.filter((employee) => employee.organizationId === organizationId);
  },
  getEmployeeById(organizationId: string, id: string): Employee | undefined {
    return readDb().employees.find((e) => e.organizationId === organizationId && e.id === id);
  },
  updateEmployee(id: string, patch: Partial<Employee>): Employee | undefined {
    const database = readDb();
    const employee = database.employees.find((e) => e.id === id);
    if (!employee) return undefined;
    Object.assign(employee, patch);
    writeDb(database);
    return employee;
  },
  getEmployeeDocuments(employeeId: string): EmployeeDocument[] {
    return readDb().employeeDocuments.filter((d) => d.employeeId === employeeId);
  },
  createEmployeeDocument(input: Omit<EmployeeDocument, 'id' | 'status' | 'requestedAt' | 'uploadedAt'>): EmployeeDocument {
    const database = readDb();
    const now = new Date().toISOString();
    const document: EmployeeDocument = { id: genId('doc'), status: 'uploaded', requestedAt: now, uploadedAt: now, ...input };
    database.employeeDocuments.push(document);
    writeDb(database);
    return document;
  },
  // Creates one 'requested' (no file yet) row per item, from the Documents
  // tab's Request Document modal.
  requestEmployeeDocuments(
    organizationId: string,
    employeeId: string,
    items: { type: DocumentType; name: string; fileName?: string; fileUrl?: string }[]
  ): EmployeeDocument[] {
    const database = readDb();
    const now = new Date().toISOString();
    const created = items.map(
      (item): EmployeeDocument => ({
        id: genId('doc'),
        organizationId,
        employeeId,
        name: item.name,
        type: item.type,
        status: 'requested',
        requestedAt: now,
        fileName: item.fileName,
        fileUrl: item.fileUrl,
      })
    );
    database.employeeDocuments.push(...created);
    writeDb(database);
    return created;
  },
  // Attaches the employee's returned/signed file to an existing 'requested'
  // row and flips it to 'uploaded', instead of leaving it pending forever or
  // making the admin delete it and start a fresh 'other'-typed row.
  fulfillEmployeeDocument(documentId: string, fileName: string, fileUrl: string): EmployeeDocument | undefined {
    const database = readDb();
    const document = database.employeeDocuments.find((d) => d.id === documentId);
    if (!document) return undefined;
    document.status = 'uploaded';
    document.fileName = fileName;
    document.fileUrl = fileUrl;
    document.uploadedAt = new Date().toISOString();
    writeDb(database);
    return document;
  },
  deleteEmployeeDocument(documentId: string) {
    const database = readDb();
    database.employeeDocuments = database.employeeDocuments.filter((d) => d.id !== documentId);
    writeDb(database);
  },
  getLeaveRequests(employeeId: string): LeaveRequest[] {
    return readDb().leaveRequests.filter((r) => r.employeeId === employeeId);
  },
  getEmployeeOnboardingTasks(employeeId: string): EmployeeOnboardingTask[] {
    return readDb().employeeOnboardingTasks.filter((t) => t.employeeId === employeeId);
  },
  setOnboardingTaskCompleted(taskId: string, completed: boolean): EmployeeOnboardingTask | undefined {
    const database = readDb();
    const task = database.employeeOnboardingTasks.find((t) => t.id === taskId);
    if (!task) return undefined;
    task.completed = completed;
    writeDb(database);
    return task;
  },
  // Paginated/filterable roster for the Employees screen — separate from
  // getEmployees above (kept as-is for the global search dropdown's "all of
  // them, I'll slice/filter myself" usage, so this doesn't disturb it).
  listEmployees(
    organizationId: string,
    params: {
      search?: string;
      department?: string;
      status?: EmployeeStatus;
      arrangement?: WorkArrangement;
      page?: number;
    } = {}
  ): { employees: Employee[]; total: number } {
    const EMPLOYEES_PAGE_SIZE = 7; // matches the design's "Showing 1-7 of 142" / 21-page pagination
    let list = readDb().employees.filter((employee) => employee.organizationId === organizationId);

    const q = params.search?.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (e) => `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) || e.email.toLowerCase().includes(q)
      );
    }
    if (params.department) list = list.filter((e) => e.departmentId === params.department);
    if (params.status) list = list.filter((e) => e.status === params.status);
    if (params.arrangement) list = list.filter((e) => e.workArrangement === params.arrangement);

    const total = list.length;
    const page = params.page ?? 1;
    const start = (page - 1) * EMPLOYEES_PAGE_SIZE;
    return { employees: list.slice(start, start + EMPLOYEES_PAGE_SIZE), total };
  },
  getJobs(organizationId: string): Job[] {
    return readDb().jobs.filter((job) => job.organizationId === organizationId);
  },
  getApplications(organizationId: string): Application[] {
    return readDb().applications.filter((application) => application.organizationId === organizationId);
  },
  createAnnouncement(input: {
    organizationId: string;
    title: string;
    message: string;
    audience: AnnouncementAudience;
    createdBy: string;
    actorName: string;
    audienceLabel: string;
  }): { announcement: Announcement; activityEntry: ActivityLogEntry } {
    const database = readDb();
    const createdAt = new Date().toISOString();
    const announcement: Announcement = {
      id: genId('announcement'),
      organizationId: input.organizationId,
      title: input.title,
      message: input.message,
      audience: input.audience,
      createdBy: input.createdBy,
      actorName: input.actorName,
      createdAt,
    };
    const activityEntry: ActivityLogEntry = {
      id: genId('activity'),
      organizationId: input.organizationId,
      category: 'announcement',
      title: `Announcement sent: "${input.title}"`,
      detail: `Sent to ${input.audienceLabel}`,
      actorName: input.actorName,
      read: false,
      createdAt,
    };
    database.announcements.push(announcement);
    database.activityLog.push(activityEntry);
    writeDb(database);
    return { announcement, activityEntry };
  },
  recordInvites(_invites: Invite[]) {
    // Mock: invites aren't modeled as their own collection yet — no-op for now,
    // kept so the service layer's shape won't need to change when they are.
  },
  createEmployee(
    input: Omit<Employee, 'id'>,
    actorName: string
  ): { employee: Employee; activityEntry: ActivityLogEntry } {
    const database = readDb();
    const employee: Employee = { id: genId('employee'), ...input };
    const createdAt = new Date().toISOString();
    const activityEntry: ActivityLogEntry = {
      id: genId('activity'),
      organizationId: input.organizationId,
      category: 'employees',
      title: `${employee.firstName} ${employee.lastName} was added as an employee`,
      detail: employee.title,
      actorName,
      statusTag: 'created',
      read: false,
      createdAt,
    };
    database.employees.push(employee);
    database.activityLog.push(activityEntry);
    // Keep the dashboard's aggregate in sync — it's a seeded counter, not
    // derived from `employees.length`, so nothing updates it automatically.
    const stats = database.dashboardStats[input.organizationId];
    if (stats) {
      stats.totalEmployees += 1;
      stats.newEmployeesThisMonth += 1;
      if (employee.status === 'active') stats.activeEmployees += 1;
    }
    writeDb(database);
    return { employee, activityEntry };
  },
  deactivateEmployee(id: string, actorName: string): { employee: Employee; activityEntry: ActivityLogEntry } | undefined {
    const database = readDb();
    const employee = database.employees.find((e) => e.id === id);
    if (!employee) return undefined;
    const wasActive = employee.status === 'active';
    employee.status = 'exited';
    const activityEntry: ActivityLogEntry = {
      id: genId('activity'),
      organizationId: employee.organizationId,
      category: 'employees',
      title: `${employee.firstName} ${employee.lastName} was deactivated`,
      detail: employee.title,
      actorName,
      read: false,
      createdAt: new Date().toISOString(),
    };
    database.activityLog.push(activityEntry);
    // totalEmployees is unaffected — the record is retained, just excluded
    // from active lists (see activeEmployees here and getEmployees' default
    // status filter, if any).
    const stats = database.dashboardStats[employee.organizationId];
    if (stats && wasActive) stats.activeEmployees -= 1;
    writeDb(database);
    return { employee, activityEntry };
  },
  sendEmployeeInvite(id: string, actorName: string): { activityEntry: ActivityLogEntry } | undefined {
    const database = readDb();
    const employee = database.employees.find((e) => e.id === id);
    if (!employee) return undefined;
    const activityEntry: ActivityLogEntry = {
      id: genId('activity'),
      organizationId: employee.organizationId,
      category: 'employees',
      title: `Invitation sent to ${employee.firstName} ${employee.lastName}`,
      detail: employee.email,
      actorName,
      read: false,
      createdAt: new Date().toISOString(),
    };
    database.activityLog.push(activityEntry);
    // Mock: no real notification/email yet — see api-contract.md. Status
    // stays 'invited'; this just records the resend as an activity entry.
    writeDb(database);
    return { activityEntry };
  },
  toPublicUser(user: StoredUser): User {
    const { password: _password, ...publicUser } = user;
    return publicUser;
  },
};
