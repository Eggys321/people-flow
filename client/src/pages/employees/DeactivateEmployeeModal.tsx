import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ActivityLogEntry, Employee } from '@people-flow/shared';
import { Button, Modal } from '@/components';
import { IconAlertTriangle } from '@/components/icons/DashboardIcons';
import { type DashboardSummary } from '@/services/dashboardService';
import { employeeService } from '@/services/employeeService';
import { useAuthStore } from '@/store/authStore';

export function DeactivateEmployeeModal({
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

  const deactivateMutation = useMutation({
    mutationFn: () => employeeService.deactivate(employee.id, user!.fullName),
    onSuccess: ({ employee: updated, activityEntry }) => {
      queryClient.setQueryData<Employee>(['employee', organizationId, employee.id], updated);
      queryClient.invalidateQueries({ queryKey: ['employees', organizationId] });
      queryClient.invalidateQueries({ queryKey: ['employeesAll', organizationId] });
      queryClient.setQueryData<DashboardSummary>(['dashboardSummary', organizationId], (old) =>
        old
          ? {
              ...old,
              stats: { ...old.stats, activeEmployees: Math.max(0, old.stats.activeEmployees - (employee.status === 'active' ? 1 : 0)) },
              recentActivity: [activityEntry, ...old.recentActivity],
            }
          : old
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
        <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-500">
          <IconAlertTriangle className="size-6" />
        </div>
        <div className="flex flex-col gap-1.5">
          <h2 className="text-lg font-bold tracking-[-0.3px] text-text">
            Deactivate {employee.firstName} {employee.lastName}?
          </h2>
          <p className="text-sm text-text-muted">
            This employee will lose access to all company systems. Their data will be retained but they will not
            appear in active employee lists. This action can be reversed.
          </p>
        </div>

        <div className="flex w-full justify-center gap-3 pt-1">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={deactivateMutation.isPending}
            onClick={() => deactivateMutation.mutate()}
            className="flex-1"
          >
            Deactivate
          </Button>
        </div>
      </div>
    </Modal>
  );
}
