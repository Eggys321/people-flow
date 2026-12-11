import { useRef, useState, type DragEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { DocumentType, Employee, EmployeeDocument, EmployeeOnboardingTask } from '@people-flow/shared';
import { LEAVE_TYPE_ALLOCATION_DAYS } from '@people-flow/shared';
import { Button, DashboardLayout } from '@/components';
import {
  IconBan,
  IconCheckCircle,
  IconDownload,
  IconMoreVertical,
  IconPencil,
  IconPlus,
  IconSend,
  IconTrash,
  IconUpload,
} from '@/components/icons/DashboardIcons';
import { useClickOutside } from '@/hooks/useClickOutside';
import { DOCUMENT_TYPE_LABEL } from '@/lib/documentDisplay';
import { ARRANGEMENT_LABEL, EMPLOYEE_STATUS_STYLE, avatarColorFor, formatEmployeeDate } from '@/lib/employeeDisplay';
import { LEAVE_STATUS_STYLE, LEAVE_TYPE_ICON, LEAVE_TYPE_LABEL, leaveDayCount } from '@/lib/leaveDisplay';
import { dashboardService } from '@/services/dashboardService';
import { departmentService } from '@/services/departmentService';
import { employeeDocumentService } from '@/services/employeeDocumentService';
import { employeeOnboardingService } from '@/services/employeeOnboardingService';
import { employeeService } from '@/services/employeeService';
import { leaveService } from '@/services/leaveService';
import { organizationService } from '@/services/organizationService';
import { useAuthStore } from '@/store/authStore';
import { DeactivateEmployeeModal } from './DeactivateEmployeeModal';
import { EmployeesSkeleton } from './EmployeesSkeleton';
import { InviteEmployeeModal } from './InviteEmployeeModal';
import { RequestDocumentModal } from './RequestDocumentModal';

type Tab = 'overview' | 'documents' | 'leave' | 'onboarding';
const TABS: { key: Tab; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'documents', label: 'Documents' },
  { key: 'leave', label: 'Leave' },
  { key: 'onboarding', label: 'Onboarding' },
];

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-[13.5px] text-text-muted">{label}</span>
      <span className="truncate text-[13.5px] font-medium text-text">{value}</span>
    </div>
  );
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-5">
      <h3 className="text-[15px] font-bold text-text">{title}</h3>
      <div className="flex flex-col gap-2.5">{children}</div>
    </div>
  );
}

function ProfileMoreActions({
  employee,
  onInvite,
  onDeactivate,
}: {
  employee: Employee;
  onInvite: () => void;
  onDeactivate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useClickOutside(containerRef, () => setOpen(false), open);

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="More actions"
        className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] border border-border text-text-muted hover:bg-surface-tint"
      >
        <IconMoreVertical className="size-4.5" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-xl border border-border bg-white py-1.5 shadow-lg">
          {employee.status === 'invited' && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onInvite();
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
                onDeactivate();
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

export function EmployeeProfilePage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { user, logout } = useAuthStore();
  const organizationId = user!.organizationId!;
  const [tab, setTab] = useState<Tab>('overview');
  const [dragOver, setDragOver] = useState(false);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fulfillInputRefs = useRef<Partial<Record<string, HTMLInputElement | null>>>({});

  const { data: org } = useQuery({
    queryKey: ['organization', organizationId],
    queryFn: () => organizationService.getById(organizationId),
  });
  const { data: summary } = useQuery({
    queryKey: ['dashboardSummary', organizationId],
    queryFn: () => dashboardService.getSummary(organizationId),
  });
  const { data: departments = [] } = useQuery({
    queryKey: ['departments', organizationId],
    queryFn: () => departmentService.list(organizationId),
  });
  const { data: employees = [] } = useQuery({
    queryKey: ['employeesAll', organizationId],
    queryFn: () => employeeService.listAll(organizationId),
  });
  const { data: employee, isLoading: isLoadingEmployee } = useQuery({
    queryKey: ['employee', organizationId, id],
    queryFn: () => employeeService.getById(organizationId, id!),
  });
  const { data: documents = [] } = useQuery({
    queryKey: ['employeeDocuments', id],
    queryFn: () => employeeDocumentService.list(id!),
    enabled: tab === 'documents',
  });
  const { data: leaveRequests = [] } = useQuery({
    queryKey: ['employeeLeave', id],
    queryFn: () => leaveService.listForEmployee(id!),
    enabled: tab === 'leave',
  });
  const { data: onboardingTasks = [] } = useQuery({
    queryKey: ['employeeOnboardingTasks', id],
    queryFn: () => employeeOnboardingService.listTasks(id!),
    enabled: tab === 'onboarding',
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: (documentId: string) => employeeDocumentService.remove(documentId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['employeeDocuments', id] }),
  });
  const addDocumentMutation = useMutation({
    mutationFn: (file: File) =>
      employeeDocumentService.create({
        organizationId,
        employeeId: id!,
        name: file.name.replace(/\.[^.]+$/, ''),
        fileName: file.name,
        type: 'other',
        fileUrl: URL.createObjectURL(file),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['employeeDocuments', id] }),
  });
  const fulfillDocumentMutation = useMutation({
    mutationFn: ({ documentId, file }: { documentId: string; file: File }) => employeeDocumentService.fulfill(documentId, file),
    onSuccess: (updated) => {
      queryClient.setQueryData<EmployeeDocument[]>(['employeeDocuments', id], (old) =>
        old ? old.map((d) => (d.id === updated.id ? updated : d)) : old
      );
    },
  });
  const toggleTaskMutation = useMutation({
    mutationFn: ({ taskId, completed }: { taskId: string; completed: boolean }) =>
      employeeOnboardingService.setTaskCompleted(taskId, completed),
    onSuccess: (task) => {
      queryClient.setQueryData<EmployeeOnboardingTask[]>(['employeeOnboardingTasks', id], (old) =>
        old ? old.map((t) => (t.id === task.id ? task : t)) : old
      );
    },
  });

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    // Mock only — no real file storage yet, same caveat as elsewhere; this
    // just records metadata + a local object URL preview.
    addDocumentMutation.mutate(file);
  }

  async function handleSignOut() {
    await logout();
    navigate('/login');
  }

  if (!org || !summary || isLoadingEmployee) {
    return <EmployeesSkeleton />;
  }

  if (!employee) {
    return (
      <DashboardLayout user={user!} org={org} stats={summary.stats} onSignOut={handleSignOut}>
        <p className="text-sm text-text-muted">Employee not found.</p>
      </DashboardLayout>
    );
  }

  const dept = departments.find((d) => d.id === employee.departmentId);
  const manager = employees.find((e) => e.id === employee.managerId);
  const statusStyle = EMPLOYEE_STATUS_STYLE[employee.status];

  const annualUsed = leaveRequests
    .filter((r) => r.type === 'annual' && r.status === 'approved')
    .reduce((sum, r) => sum + leaveDayCount(r), 0);
  const sickUsed = leaveRequests
    .filter((r) => r.type === 'sick' && r.status === 'approved')
    .reduce((sum, r) => sum + leaveDayCount(r), 0);
  const compassionateUsed = leaveRequests
    .filter((r) => r.type === 'compassionate' && r.status === 'approved')
    .reduce((sum, r) => sum + leaveDayCount(r), 0);
  const unpaidUsed = leaveRequests
    .filter((r) => r.type === 'unpaid' && r.status === 'approved')
    .reduce((sum, r) => sum + leaveDayCount(r), 0);
  const leaveStats: { type: 'annual' | 'sick' | 'compassionate' | 'unpaid'; used: number }[] = [
    { type: 'annual', used: annualUsed },
    { type: 'sick', used: sickUsed },
    { type: 'compassionate', used: compassionateUsed },
    { type: 'unpaid', used: unpaidUsed },
  ];
  const LEAVE_CHIP_STYLE: Record<string, string> = {
    annual: 'bg-chip-green text-success',
    sick: 'bg-red-50 text-red-500',
    compassionate: 'bg-chip-purple text-chip-purple-text',
    unpaid: 'bg-chip-blue text-status-review-text',
  };

  const completedCount = onboardingTasks.filter((t) => t.completed).length;
  const totalTasks = onboardingTasks.length;
  const percentComplete = totalTasks === 0 ? 0 : Math.round((completedCount / totalTasks) * 100);

  return (
    <DashboardLayout user={user!} org={org} stats={summary.stats} onSignOut={handleSignOut}>
      <div className="flex flex-col gap-5">
        <button
          type="button"
          onClick={() => navigate('/employees')}
          className="flex w-fit cursor-pointer items-center gap-1 text-[13px] font-medium text-text-muted hover:text-text"
        >
          ← Back to employees
        </button>

        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <div
              className={`flex size-14 shrink-0 items-center justify-center rounded-2xl text-base font-bold text-white ${avatarColorFor(employee.id)}`}
            >
              {employee.firstName.charAt(0)}
              {employee.lastName.charAt(0)}
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="text-xl font-bold tracking-[-0.3px] text-text">
                {employee.firstName} {employee.lastName}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-[13.5px] text-text-muted">
                <span>
                  {employee.title} · {dept?.name ?? '—'}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${statusStyle.chipBg} ${statusStyle.chipText}`}
                >
                  {statusStyle.label}
                </span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link to={`/employees/${employee.id}/edit`}>
              <Button type="button" variant="secondary" className="flex items-center gap-1.5">
                <IconPencil className="size-4" />
                Edit
              </Button>
            </Link>
            <ProfileMoreActions
              employee={employee}
              onInvite={() => setInviteModalOpen(true)}
              onDeactivate={() => setDeactivateModalOpen(true)}
            />
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <div className="inline-flex gap-1 rounded-full bg-surface-tint p-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  tab === t.key ? 'bg-white text-text shadow-sm' : 'text-text-muted hover:text-text'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {tab === 'overview' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <InfoCard title="Contact">
              <InfoRow label="Work email" value={employee.email} />
              <InfoRow label="Personal email" value={employee.personalEmail || '—'} />
              <InfoRow label="Phone" value={employee.phone || '—'} />
            </InfoCard>
            <InfoCard title="Employment">
              <InfoRow label="Department" value={dept?.name ?? '—'} />
              <InfoRow label="Job title" value={employee.title} />
              <InfoRow label="Manager" value={manager ? `${manager.firstName} ${manager.lastName}` : '—'} />
              <InfoRow label="Status" value={statusStyle.label} />
              <InfoRow label="Start date" value={formatEmployeeDate(employee.startDate)} />
              <InfoRow label="Arrangement" value={ARRANGEMENT_LABEL[employee.workArrangement]} />
            </InfoCard>
            <InfoCard title="Emergency contact">
              <InfoRow label="Name" value={employee.emergencyContactName || '—'} />
              <InfoRow label="Phone" value={employee.emergencyContactPhone || '—'} />
              <InfoRow label="Relationship" value={employee.emergencyContactRelationship || '—'} />
            </InfoCard>
            <InfoCard title="Address">
              <InfoRow label="Home address" value={employee.homeAddress || '—'} />
            </InfoCard>
          </div>
        )}

        {tab === 'documents' && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold tracking-[-0.3px] text-text">Stored Documents</h2>
                <p className="text-[13.5px] text-text-muted">HR records, regulatory documents and signed forms.</p>
              </div>
              <Button
                type="button"
                variant="secondary"
                className="flex shrink-0 items-center justify-center gap-2"
                onClick={() => setRequestModalOpen(true)}
              >
                <IconPlus className="size-4" />
                Request document
              </Button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border bg-white">
              <table className="w-full min-w-150 border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-[11px] font-semibold uppercase tracking-[0.04em] text-text-muted-2">
                    <th className="px-5 py-3.5">Document name</th>
                    <th className="px-5 py-3.5">Type</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5" />
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => {
                    const pending = doc.status === 'requested';
                    // A pending row with a file attached is a blank form HR sent for the
                    // employee to sign and return — still pending, but downloadable.
                    const awaitingSignature = pending && !!doc.fileUrl;
                    return (
                      <tr key={doc.id} className="border-b border-border-subtle last:border-b-0">
                        <td className="px-5 py-3.5">
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${
                                pending ? 'bg-chip-yellow text-chip-yellow-text' : 'bg-chip-blue text-status-review-text'
                              }`}
                            >
                              {awaitingSignature ? (
                                <IconPencil className="size-4" />
                              ) : pending ? (
                                <IconUpload className="size-4" />
                              ) : (
                                <IconDownload className="size-4 rotate-180" />
                              )}
                            </div>
                            <div className="flex min-w-0 flex-col">
                              <span className="truncate font-semibold text-text">{doc.name}</span>
                              <span className={`truncate text-xs ${pending ? 'italic text-text-muted' : 'text-text-muted'}`}>
                                {awaitingSignature ? 'Awaiting signature' : pending ? 'Awaiting upload' : doc.fileName}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-text-muted">{DOCUMENT_TYPE_LABEL[doc.type]}</td>
                        <td className="px-5 py-3.5 text-text-muted">
                          {formatEmployeeDate(pending ? doc.requestedAt : doc.uploadedAt)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            {pending && (
                              <span className="rounded-full bg-chip-yellow px-2.5 py-1 text-[11px] font-semibold text-chip-yellow-text">
                                Pending
                              </span>
                            )}
                            {!pending && (
                              <button
                                type="button"
                                aria-label="Download"
                                disabled={!doc.fileUrl}
                                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-text-muted hover:bg-surface-tint disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <IconDownload className="size-4" />
                              </button>
                            )}
                            {awaitingSignature && (
                              <button
                                type="button"
                                aria-label="Download form"
                                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-text-muted hover:bg-surface-tint"
                              >
                                <IconDownload className="size-4" />
                              </button>
                            )}
                            {pending && (
                              <>
                                <input
                                  ref={(el) => {
                                    fulfillInputRefs.current[doc.id] = el;
                                  }}
                                  type="file"
                                  accept=".pdf,.png,.jpg,.jpeg,.docx"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) fulfillDocumentMutation.mutate({ documentId: doc.id, file });
                                  }}
                                  className="sr-only"
                                />
                                <button
                                  type="button"
                                  aria-label="Mark as received"
                                  title="Mark as received"
                                  onClick={() => fulfillInputRefs.current[doc.id]?.click()}
                                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-primary hover:bg-primary/10"
                                >
                                  <IconUpload className="size-4" />
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              aria-label={pending ? 'Cancel request' : 'Delete'}
                              onClick={() => deleteDocumentMutation.mutate(doc.id)}
                              className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-red-500 hover:bg-red-50"
                            >
                              <IconTrash className="size-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {documents.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-sm text-text-muted">
                        No documents stored for this employee yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div
              onDragOver={(e: DragEvent) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e: DragEvent) => {
                e.preventDefault();
                setDragOver(false);
                handleFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
                dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex size-10 items-center justify-center rounded-full bg-chip-purple text-chip-purple-text">
                <IconUpload className="size-5" />
              </div>
              <p className="text-sm font-semibold text-text">Drag and drop files here or click to browse</p>
              <p className="text-xs text-text-muted-2">Supported formats: PDF, PNG, JPG, Docx (Max 10MB)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.docx"
                onChange={(e) => handleFiles(e.target.files)}
                className="sr-only"
              />
            </div>
          </div>
        )}

        {tab === 'leave' && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {leaveStats.map(({ type, used }) => {
                const Icon = LEAVE_TYPE_ICON[type];
                const total = LEAVE_TYPE_ALLOCATION_DAYS[type];
                return (
                  <div key={type} className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-5">
                    <div className="flex items-center justify-between">
                      <div className={`flex size-9 items-center justify-center rounded-[10px] ${LEAVE_CHIP_STYLE[type]}`}>
                        <Icon className="size-4.5" />
                      </div>
                      <span className="text-xs text-text-muted">Used / Total</span>
                    </div>
                    <div>
                      <p className="text-[13.5px] text-text-muted">{LEAVE_TYPE_LABEL[type]}</p>
                      <p className="text-[22px] font-extrabold tracking-[-0.3px] text-text">
                        {used}
                        <span className="text-sm font-normal text-text-muted"> / {total} Days</span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-[-0.3px] text-text">Past Leave Requests</h2>
              <p className="text-[13.5px] text-text-muted">Track and manage previous time-off schedules and status.</p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border bg-white">
              <table className="w-full min-w-175 border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-[11px] font-semibold uppercase tracking-[0.04em] text-text-muted-2">
                    <th className="px-5 py-3.5">Leave type</th>
                    <th className="px-5 py-3.5">Start date</th>
                    <th className="px-5 py-3.5">End date</th>
                    <th className="px-5 py-3.5">Days</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {leaveRequests.map((req) => {
                    const style = LEAVE_STATUS_STYLE[req.status];
                    return (
                      <tr key={req.id} className="border-b border-border-subtle last:border-b-0">
                        <td className="px-5 py-3.5 font-semibold text-text">{LEAVE_TYPE_LABEL[req.type]}</td>
                        <td className="px-5 py-3.5 text-text-muted">{formatEmployeeDate(req.startDate)}</td>
                        <td className="px-5 py-3.5 text-text-muted">{formatEmployeeDate(req.endDate)}</td>
                        <td className="px-5 py-3.5 text-text-muted">{leaveDayCount(req)} Days</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.02em] ${style.chipBg} ${style.chipText}`}
                          >
                            {style.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-text-muted">{req.reason}</td>
                      </tr>
                    );
                  })}
                  {leaveRequests.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-sm text-text-muted">
                        No leave requests for this employee yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'onboarding' && (
          <div className="flex flex-col gap-5">
            <div className="rounded-2xl border border-border bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[15px] font-bold text-text">Onboarding progress</h2>
                <span className="text-[13px] font-semibold text-text-muted">
                  {percentComplete}% Complete — {completedCount} of {totalTasks} tasks done
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-tint">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percentComplete}%` }} />
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-[-0.3px] text-text">Onboarding Checklist</h2>
              <p className="text-[13.5px] text-text-muted">Complete all setup actions to activate full access privileges.</p>
            </div>

            <div className="flex flex-col rounded-2xl border border-border bg-white">
              {onboardingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-3.5 last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => toggleTaskMutation.mutate({ taskId: task.id, completed: !task.completed })}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    {task.completed ? (
                      <IconCheckCircle className="size-5 shrink-0 text-success" />
                    ) : (
                      <span className="size-5 shrink-0 rounded-full border-2 border-border" />
                    )}
                    <div className="flex min-w-0 flex-col">
                      <span
                        className={`truncate text-sm font-medium ${task.completed ? 'text-text-muted line-through' : 'text-text'}`}
                      >
                        {task.label}
                        {task.required && !task.completed && <span className="text-red-500"> *</span>}
                      </span>
                      <span className="text-xs text-text-muted-2">Due {formatEmployeeDate(task.dueDate)}</span>
                    </div>
                  </button>
                  {task.documentType && (
                    <span className="shrink-0 rounded-full bg-chip-blue px-2.5 py-1 text-[11px] font-semibold text-status-review-text">
                      {DOCUMENT_TYPE_LABEL[task.documentType as DocumentType]}
                    </span>
                  )}
                </div>
              ))}
              {onboardingTasks.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-text-muted">No onboarding checklist for this employee yet.</p>
              )}
            </div>
          </div>
        )}
      </div>

      <RequestDocumentModal
        organizationId={organizationId}
        employeeId={employee.id}
        open={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
      />
      {inviteModalOpen && (
        <InviteEmployeeModal employee={employee} organizationId={organizationId} onClose={() => setInviteModalOpen(false)} />
      )}
      {deactivateModalOpen && (
        <DeactivateEmployeeModal
          employee={employee}
          organizationId={organizationId}
          onClose={() => setDeactivateModalOpen(false)}
        />
      )}
    </DashboardLayout>
  );
}
