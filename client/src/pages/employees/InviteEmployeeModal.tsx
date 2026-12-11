import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ActivityLogEntry, Employee } from '@people-flow/shared';
import { Button, Modal } from '@/components';
import { IconMail } from '@/components/icons/DashboardIcons';
import { type DashboardSummary } from '@/services/dashboardService';
import { employeeService } from '@/services/employeeService';
import { useAuthStore } from '@/store/authStore';

export function InviteEmployeeModal({
  employee,
  organizationId,
  onClose,
}: {
  employee: Employee;
  organizationId: string;
  onClose: () => void;
}) {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const inviteMutation = useMutation({
    mutationFn: () => employeeService.sendInvite(employee.id, user!.fullName),
    onSuccess: ({ activityEntry }) => {
      queryClient.setQueryData<DashboardSummary>(['dashboardSummary', organizationId], (old) =>
        old ? { ...old, recentActivity: [activityEntry, ...old.recentActivity] } : old
      );
      queryClient.setQueryData<ActivityLogEntry[]>(['notifications', organizationId], (old) =>
        old ? [activityEntry, ...old] : old
      );
      onClose();
    },
  });

  return (
    <Modal open onClose={onClose}>
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-chip-blue text-status-review-text">
          <IconMail className="size-6" />
        </div>
        <div className="flex flex-col gap-1.5">
          <h2 className="text-lg font-bold tracking-[-0.3px] text-text">Send invitation?</h2>
          <p className="text-sm text-text-muted">
            An invitation email will be sent to <span className="font-semibold text-text">{employee.email}</span> with
            instructions to set up their account and access company systems.
          </p>
        </div>

        <div className="flex w-full justify-center gap-3 pt-1">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="button" loading={inviteMutation.isPending} onClick={() => inviteMutation.mutate()} className="flex-1">
            Send invite
          </Button>
        </div>
      </div>
    </Modal>
  );
}
