import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { EmployeeStatus, WorkArrangement } from '@people-flow/shared';
import { Button, DashboardLayout, SelectInput, TextInput } from '@/components';
import { IconUser } from '@/components/icons/DashboardIcons';
import { ARRANGEMENT_LABEL, EMPLOYEE_STATUS_STYLE } from '@/lib/employeeDisplay';
import { type DashboardSummary, dashboardService } from '@/services/dashboardService';
import { departmentService } from '@/services/departmentService';
import { employeeService } from '@/services/employeeService';
import { organizationService } from '@/services/organizationService';
import { useAuthStore } from '@/store/authStore';
import { employeeSchema, fieldErrors, type EmployeeFormValues } from '@/validation';
import { EmployeesSkeleton } from './EmployeesSkeleton';

const WORK_ARRANGEMENT_OPTIONS: WorkArrangement[] = ['onsite', 'hybrid', 'remote'];
const EDITABLE_STATUS_OPTIONS: EmployeeStatus[] = ['invited', 'active', 'on_leave', 'suspended', 'exited'];

// Design only has a single "Full name" field — split on submit rather than
// adding a second input the design doesn't have. First word is firstName,
// everything after is lastName (works for the vast majority of real names;
// a one-word name just leaves lastName empty).
function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const [firstName = '', ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.join(' ') };
}

export function EmployeeFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const queryClient = useQueryClient();
  const { user, logout } = useAuthStore();
  const organizationId = user!.organizationId!;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [personalEmail, setPersonalEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [departmentId, setDepartmentId] = useState('');
  const [managerId, setManagerId] = useState('');
  const [title, setTitle] = useState('');
  const [workArrangement, setWorkArrangement] = useState('');
  const [startDate, setStartDate] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [homeAddress, setHomeAddress] = useState('');
  // Only ever user-editable in edit mode — a new employee always starts
  // 'invited' (the contract's POST behaviour), shown fixed, not a real field.
  const [status, setStatus] = useState<EmployeeStatus>('invited');
  const [errors, setErrors] = useState<Partial<Record<keyof EmployeeFormValues, string>>>({});
  const [loadedExisting, setLoadedExisting] = useState(false);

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
  const { data: existing, isLoading: isLoadingExisting } = useQuery({
    queryKey: ['employee', organizationId, id],
    queryFn: () => employeeService.getById(organizationId, id!),
    enabled: isEdit,
  });

  // Pre-fill once, the first time the existing record arrives — not on every
  // render, so the user's own edits aren't clobbered by a background refetch.
  useEffect(() => {
    if (!existing || loadedExisting) return;
    setFullName(`${existing.firstName} ${existing.lastName}`.trim());
    setEmail(existing.email);
    setPersonalEmail(existing.personalEmail ?? '');
    setPhone(existing.phone ?? '');
    setPhotoUrl(existing.photoUrl);
    setDepartmentId(existing.departmentId);
    setManagerId(existing.managerId ?? '');
    setTitle(existing.title);
    setWorkArrangement(existing.workArrangement);
    setStartDate(existing.startDate ?? '');
    setEmergencyContactName(existing.emergencyContactName ?? '');
    setEmergencyContactPhone(existing.emergencyContactPhone ?? '');
    setHomeAddress(existing.homeAddress ?? '');
    setStatus(existing.status);
    setLoadedExisting(true);
  }, [existing, loadedExisting]);

  const departmentOptions = departments.map((d) => ({ value: d.id, label: d.name }));
  // A person can't manage themselves — only relevant in edit mode.
  const managerOptions = employees
    .filter((e) => e.id !== id)
    .map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` }));
  const arrangementOptions = WORK_ARRANGEMENT_OPTIONS.map((a) => ({ value: a, label: ARRANGEMENT_LABEL[a] }));

  function currentValues(): EmployeeFormValues {
    return {
      fullName,
      email,
      personalEmail,
      phone,
      departmentId,
      managerId,
      title,
      workArrangement,
      startDate,
      emergencyContactName,
      emergencyContactPhone,
      homeAddress,
    };
  }

  function revalidate(next: EmployeeFormValues) {
    if (Object.keys(errors).length === 0) return;
    const result = employeeSchema.safeParse(next);
    setErrors(result.success ? {} : fieldErrors(result.error));
  }

  function field<K extends keyof EmployeeFormValues>(key: K, setter: (value: string) => void) {
    return (value: string) => {
      setter(value);
      revalidate({ ...currentValues(), [key]: value });
    };
  }

  const createMutation = useMutation({
    mutationFn: () => {
      const { firstName, lastName } = splitFullName(fullName);
      return employeeService.create(
        {
          organizationId,
          firstName,
          lastName,
          email,
          personalEmail: personalEmail || undefined,
          phone: phone || undefined,
          photoUrl,
          departmentId,
          managerId: managerId || undefined,
          title,
          workArrangement: workArrangement as WorkArrangement,
          startDate: startDate || undefined,
          status: 'invited',
          emergencyContactName: emergencyContactName || undefined,
          emergencyContactPhone: emergencyContactPhone || undefined,
          homeAddress: homeAddress || undefined,
        },
        user!.fullName
      );
    },
    onSuccess: ({ activityEntry }) => {
      queryClient.invalidateQueries({ queryKey: ['employees', organizationId] });
      queryClient.invalidateQueries({ queryKey: ['employeesAll', organizationId] });
      queryClient.invalidateQueries({ queryKey: ['departments', organizationId] });
      queryClient.setQueryData<DashboardSummary>(['dashboardSummary', organizationId], (old) =>
        old
          ? {
              ...old,
              stats: { ...old.stats, totalEmployees: old.stats.totalEmployees + 1 },
              recentActivity: [activityEntry, ...old.recentActivity],
            }
          : old
      );
      navigate('/employees');
    },
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      const { firstName, lastName } = splitFullName(fullName);
      return employeeService.update(id!, {
        firstName,
        lastName,
        email,
        personalEmail: personalEmail || undefined,
        phone: phone || undefined,
        photoUrl,
        departmentId,
        managerId: managerId || undefined,
        title,
        workArrangement: workArrangement as WorkArrangement,
        startDate: startDate || undefined,
        status,
        emergencyContactName: emergencyContactName || undefined,
        emergencyContactPhone: emergencyContactPhone || undefined,
        homeAddress: homeAddress || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees', organizationId] });
      queryClient.invalidateQueries({ queryKey: ['employeesAll', organizationId] });
      queryClient.invalidateQueries({ queryKey: ['departments', organizationId] });
      queryClient.invalidateQueries({ queryKey: ['employee', organizationId, id] });
      navigate('/employees');
    },
  });

  const mutation = isEdit ? updateMutation : createMutation;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = employeeSchema.safeParse(currentValues());
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    mutation.mutate();
  }

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    // Mock only — there's no real file storage yet, so this is just a local
    // preview (an object URL); it won't survive a reload or show for anyone else.
    setPhotoUrl(URL.createObjectURL(file));
  }

  async function handleSignOut() {
    await logout();
    navigate('/login');
  }

  if (!org || !summary || (isEdit && isLoadingExisting)) {
    return <EmployeesSkeleton />;
  }

  return (
    <DashboardLayout user={user!} org={org} stats={summary.stats} onSignOut={handleSignOut}>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => navigate('/employees')}
            className="flex w-fit cursor-pointer items-center gap-1 text-[13px] font-medium text-text-muted hover:text-text"
          >
            ← Back to employees
          </button>
          <h1 className="text-[28px] font-extrabold tracking-[-0.5px] text-text sm:text-[32px]">
            {isEdit ? 'Edit employee' : 'Add employee'}
          </h1>
          <p className="text-[14.5px] text-text-muted">
            {isEdit
              ? 'Update staff profile, job metrics, and emergency coordinates.'
              : 'Create a new staff record and send them an invitation to activate their account.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6 rounded-2xl border border-border bg-white p-5 sm:p-6">
          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-text">Profile photo</h2>
              <p className="text-[13px] text-text-muted">Optional. A clear headshot helps colleagues recognise them.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-tint text-text-muted-2">
                {photoUrl ? (
                  <img src={photoUrl} alt="" className="size-full object-cover" />
                ) : (
                  <IconUser className="size-7" />
                )}
              </div>
              <label className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-border px-4 py-2.5 text-sm font-semibold text-text hover:bg-surface-tint">
                {isEdit ? 'Change photo' : 'Upload photo'}
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="sr-only" />
              </label>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-text">Personal details</h2>
              <p className="text-[13px] text-text-muted">Basic contact information for this employee.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextInput
                id="employeeFullName"
                label="Full name *"
                placeholder="e.g. Daniel Okoro"
                value={fullName}
                onChange={(e) => field('fullName', setFullName)(e.target.value)}
                error={errors.fullName}
              />
              <TextInput
                id="employeeWorkEmail"
                label="Work email *"
                placeholder="name@peopleflow.co"
                value={email}
                onChange={(e) => field('email', setEmail)(e.target.value)}
                error={errors.email}
              />
              <TextInput
                id="employeePersonalEmail"
                label="Personal email"
                placeholder="name@gmail.com"
                value={personalEmail}
                onChange={(e) => field('personalEmail', setPersonalEmail)(e.target.value)}
                error={errors.personalEmail}
              />
              <TextInput
                id="employeePhone"
                label="Phone number"
                placeholder="+234 800 000 0000"
                value={phone}
                onChange={(e) => field('phone', setPhone)(e.target.value)}
                error={errors.phone}
              />
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-text">Role &amp; placement</h2>
              <p className="text-[13px] text-text-muted">Where this person sits in the organisation.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectInput
                id="employeeDepartment"
                label="Department *"
                placeholder="Select department"
                options={departmentOptions}
                value={departmentId}
                onChange={(e) => field('departmentId', setDepartmentId)(e.target.value)}
                error={errors.departmentId}
              />
              <TextInput
                id="employeeTitle"
                label="Job title *"
                placeholder="e.g. Frontend Engineer"
                value={title}
                onChange={(e) => field('title', setTitle)(e.target.value)}
                error={errors.title}
              />
              <SelectInput
                id="employeeManager"
                label="Manager"
                placeholder="Select manager"
                options={managerOptions}
                value={managerId}
                onChange={(e) => field('managerId', setManagerId)(e.target.value)}
                error={errors.managerId}
              />
              {isEdit ? (
                <SelectInput
                  id="employeeStatus"
                  label="Employment status"
                  placeholder="Select status"
                  options={EDITABLE_STATUS_OPTIONS.map((s) => ({ value: s, label: EMPLOYEE_STATUS_STYLE[s].label }))}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as EmployeeStatus)}
                />
              ) : (
                <div className="flex w-full flex-col gap-1.75">
                  <label className="text-[13px] font-medium text-text">Employment status</label>
                  {/* Fixed, not a real field — every new employee starts
                      'invited' per the contract; status only becomes editable
                      once the record exists (see the Edit form above). */}
                  <div className="w-full cursor-not-allowed rounded-[10px] border-2 border-border bg-surface-tint px-3.5 py-3 text-sm text-text-muted">
                    Invited
                  </div>
                </div>
              )}
              <SelectInput
                id="employeeWorkArrangement"
                label="Work arrangement *"
                placeholder="Select arrangement"
                options={arrangementOptions}
                value={workArrangement}
                onChange={(e) => field('workArrangement', setWorkArrangement)(e.target.value)}
                error={errors.workArrangement}
              />
              <TextInput
                id="employeeStartDate"
                label="Start date"
                type="date"
                value={startDate}
                onChange={(e) => field('startDate', setStartDate)(e.target.value)}
                error={errors.startDate}
              />
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-text">Emergency contact &amp; address</h2>
              <p className="text-[13px] text-text-muted">Kept private and visible only to HR administrators.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextInput
                id="employeeContactName"
                label="Contact name"
                placeholder="Full name"
                value={emergencyContactName}
                onChange={(e) => field('emergencyContactName', setEmergencyContactName)(e.target.value)}
                error={errors.emergencyContactName}
              />
              <TextInput
                id="employeeContactPhone"
                label="Contact phone"
                placeholder="+234 800 000 0000"
                value={emergencyContactPhone}
                onChange={(e) => field('emergencyContactPhone', setEmergencyContactPhone)(e.target.value)}
                error={errors.emergencyContactPhone}
              />
              <div className="sm:col-span-2">
                <TextInput
                  id="employeeHomeAddress"
                  label="Home address"
                  placeholder="Street, city, state"
                  value={homeAddress}
                  onChange={(e) => field('homeAddress', setHomeAddress)(e.target.value)}
                  error={errors.homeAddress}
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-border-subtle pt-5 sm:flex-row">
            <Button type="button" variant="secondary" onClick={() => navigate('/employees')}>
              Cancel
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              {isEdit ? 'Save changes' : 'Save and invite'}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
