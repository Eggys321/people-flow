import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Employee, EmployeeStatus, WorkArrangement } from '@people-flow/shared';
import { Button, DashboardLayout } from '@/components';
import {
  IconBan,
  IconEye,
  IconMoreVertical,
  IconPencil,
  IconPlus,
  IconSearch,
  IconSend,
} from '@/components/icons/DashboardIcons';
import { useClickOutside } from '@/hooks/useClickOutside';
import { ARRANGEMENT_LABEL, EMPLOYEE_STATUS_STYLE, avatarColorFor, formatEmployeeDate } from '@/lib/employeeDisplay';
import { dashboardService } from '@/services/dashboardService';
import { departmentService } from '@/services/departmentService';
import { employeeService } from '@/services/employeeService';
import { organizationService } from '@/services/organizationService';
import { useAuthStore } from '@/store/authStore';
import chevronDown from '@/assets/icons/chevron-down.svg';
import { DeactivateEmployeeModal } from './DeactivateEmployeeModal';
import { EmptyStateEmployees } from './EmptyStateEmployees';
import { EmployeesSkeleton } from './EmployeesSkeleton';
import { InviteEmployeeModal } from './InviteEmployeeModal';

const STATUS_OPTIONS: EmployeeStatus[] = ['active', 'on_leave', 'invited', 'suspended', 'exited'];
const ARRANGEMENT_OPTIONS: WorkArrangement[] = ['onsite', 'hybrid', 'remote'];

// Always shows up to 3 consecutive pages starting at `current`, then an
// ellipsis, then the last page — matches the design's "1 2 3 … 21" on page 1.
function buildPageList(current: number, total: number): (number | '…')[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(1, Math.min(current, total - 2));
  const pages = [start, start + 1, start + 2].filter((p) => p <= total);
  const result: (number | '…')[] = [...pages];
  const last = pages[pages.length - 1];
  if (last < total - 1) result.push('…');
  if (last < total) result.push(total);
  return result;
}

function FilterPill<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T | '';
  onChange: (value: T | '') => void;
  options: { value: T; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useClickOutside(containerRef, () => setOpen(false), open);

  const selectedLabel = (value && options.find((opt) => opt.value === value)?.label) || 'All';

  // A custom listbox, not a native <select> — native <option> rows are
  // OS-rendered and mobile browsers (Safari especially) ignore almost any
  // CSS targeting them, so there's no reliable way to control their padding
  // across platforms. This also fixes the width-ballooning quirk natively:
  // the trigger's width is ours to set, unaffected by option text length.
  return (
    <div ref={containerRef} className="relative w-full shrink-0 sm:w-40">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full cursor-pointer items-center gap-1.5 rounded-[10px] border-2 bg-white px-3.5 py-2.5 text-left text-sm outline-none ${
          open ? 'border-primary ring-2 ring-primary/25' : 'border-border'
        }`}
      >
        <span className="shrink-0 text-text-muted">{label}:</span>
        <span className="min-w-0 flex-1 truncate font-semibold text-text">{selectedLabel}</span>
        <img
          src={chevronDown}
          alt=""
          className={`h-2 w-3 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-auto rounded-xl border border-border bg-white py-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => {
              onChange('');
              setOpen(false);
            }}
            className={`flex w-full cursor-pointer items-center px-4 py-2.5 text-left text-sm font-semibold ${
              value === '' ? 'bg-primary/10 text-primary' : 'text-text hover:bg-surface-tint'
            }`}
          >
            All
          </button>
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={`flex w-full cursor-pointer items-center px-4 py-2.5 text-left text-sm font-semibold ${
                value === opt.value ? 'bg-primary/10 text-primary' : 'text-text hover:bg-surface-tint'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function RowActions({
  employee,
  onInvite,
  onDeactivate,
}: {
  employee: Employee;
  onInvite: (employee: Employee) => void;
  onDeactivate: (employee: Employee) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useClickOutside(containerRef, () => setOpen(false), open);

  return (
    <div ref={containerRef} className="relative flex justify-end">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Row actions"
        className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-text-muted hover:bg-surface-tint"
      >
        <IconMoreVertical className="size-4.5" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-xl border border-border bg-white py-1.5 shadow-lg">
          <Link
            to={`/employees/${employee.id}`}
            onClick={() => setOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-text hover:bg-surface-tint"
          >
            <IconEye className="size-4" />
            View profile
          </Link>
          <Link
            to={`/employees/${employee.id}/edit`}
            onClick={() => setOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-text hover:bg-surface-tint"
          >
            <IconPencil className="size-4" />
            Edit
          </Link>
          {employee.status === 'invited' && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onInvite(employee);
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-text hover:bg-surface-tint"
            >
              <IconSend className="size-4" />
              Invite
            </button>
          )}
          {employee.status !== 'exited' && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onDeactivate(employee);
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-red-500 hover:bg-surface-tint"
            >
              <IconBan className="size-4" />
              Deactivate
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function EmployeesPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const organizationId = user!.organizationId!;

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState<EmployeeStatus | ''>('');
  const [arrangement, setArrangement] = useState<WorkArrangement | ''>('');
  const [page, setPage] = useState(1);
  const [inviteTarget, setInviteTarget] = useState<Employee | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<Employee | null>(null);

  const { data: org } = useQuery({
    queryKey: ['organization', organizationId],
    queryFn: () => organizationService.getById(organizationId),
  });
  const { data: summary } = useQuery({
    queryKey: ['dashboardSummary', organizationId],
    queryFn: () => dashboardService.getSummary(organizationId),
  });
  const { data: departments } = useQuery({
    queryKey: ['departments', organizationId],
    queryFn: () => departmentService.list(organizationId),
  });
  const { data: result, isFetching } = useQuery({
    queryKey: ['employees', organizationId, { search, department, status, arrangement, page }],
    queryFn: () =>
      employeeService.list(organizationId, {
        search: search || undefined,
        department: department || undefined,
        status: status || undefined,
        arrangement: arrangement || undefined,
        page,
      }),
    placeholderData: keepPreviousData,
  });

  async function handleSignOut() {
    await logout();
    navigate('/login');
  }

  if (!org || !summary) {
    return <EmployeesSkeleton />;
  }

  const isOrgEmpty = summary.stats.totalEmployees === 0;

  const PAGE_SIZE = 7;
  const total = result?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  function resetToFirstPage<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(1);
    };
  }

  return (
    <DashboardLayout user={user!} org={org} stats={summary.stats} onSignOut={handleSignOut}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-[28px] font-extrabold tracking-[-0.5px] text-text sm:text-[32px]">Employees</h1>
            <p className="text-[14.5px] text-text-muted">
              Manage your organisation&apos;s staff records, roles, and employment status.
            </p>
          </div>
          <Button type="button" className="flex shrink-0 items-center justify-center gap-2" onClick={() => navigate('/employees/new')}>
            <IconPlus className="size-4" />
            Add employee
          </Button>
        </div>

        {isOrgEmpty ? (
          <EmptyStateEmployees />
        ) : (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {/* max-w caps it instead of letting flex-1 stretch it across all
                  remaining row width — the design's search bar is a moderate,
                  fixed-feeling width, not full-bleed. */}
              <div className="relative min-w-0 sm:max-w-80 sm:flex-1">
                <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-text-muted-2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => resetToFirstPage(setSearch)(e.target.value)}
                  placeholder="Search by name or email…"
                  className="w-full min-w-0 rounded-[10px] border-2 border-border bg-white py-2.5 pl-10 pr-3.5 text-sm text-text outline-none transition-colors placeholder-text-muted-2 focus:border-primary focus:ring-2 focus:ring-primary/25"
                />
              </div>
              <FilterPill
                label="Department"
                value={department}
                onChange={resetToFirstPage(setDepartment)}
                options={(departments ?? []).map((d) => ({ value: d.id, label: d.name }))}
              />
              <FilterPill
                label="Status"
                value={status}
                onChange={resetToFirstPage(setStatus)}
                options={STATUS_OPTIONS.map((s) => ({ value: s, label: EMPLOYEE_STATUS_STYLE[s].label }))}
              />
              <FilterPill
                label="Arrangement"
                value={arrangement}
                onChange={resetToFirstPage(setArrangement)}
                options={ARRANGEMENT_OPTIONS.map((a) => ({ value: a, label: ARRANGEMENT_LABEL[a] }))}
              />
            </div>

            <div className={`overflow-x-auto rounded-2xl border border-border bg-white transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
              <table className="w-full min-w-200 border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-[11px] font-semibold uppercase tracking-[0.04em] text-text-muted-2">
                    <th className="px-5 py-3.5">Employee</th>
                    <th className="px-5 py-3.5">Department</th>
                    <th className="px-5 py-3.5">Job title</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Arrangement</th>
                    <th className="px-5 py-3.5">Start date</th>
                    <th className="px-5 py-3.5" />
                  </tr>
                </thead>
                <tbody>
                  {(result?.employees ?? []).map((employee) => {
                    const statusStyle = EMPLOYEE_STATUS_STYLE[employee.status];
                    const dept = departments?.find((d) => d.id === employee.departmentId);
                    return (
                      <tr key={employee.id} className="border-b border-border-subtle last:border-b-0 hover:bg-surface-tint/50">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${avatarColorFor(employee.id)}`}
                            >
                              {employee.firstName.charAt(0)}
                              {employee.lastName.charAt(0)}
                            </div>
                            <div className="flex min-w-0 flex-col">
                              <span className="truncate font-semibold text-text">
                                {employee.firstName} {employee.lastName}
                              </span>
                              <span className="truncate text-xs text-text-muted">{employee.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-text-muted">{dept?.name ?? '—'}</td>
                        <td className="px-5 py-3.5 text-text">{employee.title}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${statusStyle.chipBg} ${statusStyle.chipText}`}
                          >
                            {statusStyle.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-text-muted">{ARRANGEMENT_LABEL[employee.workArrangement]}</td>
                        <td className="px-5 py-3.5 text-text-muted">{formatEmployeeDate(employee.startDate)}</td>
                        <td className="px-5 py-3.5">
                          <RowActions employee={employee} onInvite={setInviteTarget} onDeactivate={setDeactivateTarget} />
                        </td>
                      </tr>
                    );
                  })}
                  {result && result.employees.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-10 text-center text-sm text-text-muted">
                        No employees match these filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-[13px] text-text-muted">
                {total === 0 ? 'No employees' : `Showing ${rangeStart}-${rangeEnd} of ${total} employees`}
              </p>
              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    aria-label="Previous page"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border text-text-muted hover:bg-surface-tint disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ←
                  </button>
                  {buildPageList(page, totalPages).map((p, i) =>
                    p === '…' ? (
                      <span key={`ellipsis-${i}`} className="px-1 text-text-muted-2">
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPage(p)}
                        className={`flex size-8 cursor-pointer items-center justify-center rounded-lg text-sm font-semibold ${
                          p === page ? 'bg-primary text-primary-text-on' : 'text-text-muted hover:bg-surface-tint'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    aria-label="Next page"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border text-text-muted hover:bg-surface-tint disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {inviteTarget && (
        <InviteEmployeeModal employee={inviteTarget} organizationId={organizationId} onClose={() => setInviteTarget(null)} />
      )}
      {deactivateTarget && (
        <DeactivateEmployeeModal
          employee={deactivateTarget}
          organizationId={organizationId}
          onClose={() => setDeactivateTarget(null)}
        />
      )}
    </DashboardLayout>
  );
}
