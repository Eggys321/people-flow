import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ActivityLogEntry } from '@people-flow/shared';
import { Button } from './Button';
import { Modal } from './Modal';
import { SelectInput } from './SelectInput';
import { TextArea } from './TextArea';
import { TextInput } from './TextInput';
import type { DashboardSummary } from '@/services/dashboardService';
import { announcementService } from '@/services/announcementService';
import { departmentService } from '@/services/departmentService';
import { useAuthStore } from '@/store/authStore';
import { announcementSchema, fieldErrors, type AnnouncementFormValues } from '@/validation';

export function SendAnnouncementModal({
  organizationId,
  open,
  onClose,
}: {
  organizationId: string;
  open: boolean;
  onClose: () => void;
}) {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('all');
  const [errors, setErrors] = useState<Partial<Record<keyof AnnouncementFormValues, string>>>({});

  const { data: departments = [] } = useQuery({
    queryKey: ['departments', organizationId],
    queryFn: () => departmentService.list(organizationId),
    enabled: open,
  });

  const audienceOptions = [
    { value: 'all', label: 'All staff' },
    ...departments.map((dept) => ({ value: dept.id, label: `${dept.name} only` })),
  ];

  const sendMutation = useMutation({
    mutationFn: () => {
      const audienceLabel = audienceOptions.find((opt) => opt.value === audience)?.label ?? 'All staff';
      return announcementService.send({
        organizationId,
        title,
        message,
        audience,
        audienceLabel,
        createdBy: user!.id,
        actorName: user!.fullName,
      });
    },
    onSuccess: ({ activityEntry }) => {
      queryClient.setQueryData<DashboardSummary>(['dashboardSummary', organizationId], (old) =>
        old ? { ...old, recentActivity: [activityEntry, ...old.recentActivity] } : old
      );
      queryClient.setQueryData<ActivityLogEntry[]>(['notifications', organizationId], (old) =>
        old ? [activityEntry, ...old] : old
      );
      resetAndClose();
    },
  });

  function resetAndClose() {
    setTitle('');
    setMessage('');
    setAudience('all');
    setErrors({});
    onClose();
  }

  function revalidate(next: AnnouncementFormValues) {
    if (Object.keys(errors).length === 0) return;
    const result = announcementSchema.safeParse(next);
    setErrors(result.success ? {} : fieldErrors(result.error));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = announcementSchema.safeParse({ title, message, audience });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    sendMutation.mutate();
  }

  return (
    <Modal open={open} onClose={resetAndClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold tracking-[-0.3px] text-text">Send announcement</h2>
          <p className="text-sm text-text-muted">Broadcast an update to employees across your organisation.</p>
        </div>

        <TextInput
          id="announcementTitle"
          label="Title"
          placeholder="Enter announcement title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            revalidate({ title: e.target.value, message, audience });
          }}
          error={errors.title}
        />
        <TextArea
          id="announcementMessage"
          label="Message"
          placeholder="Write your message here..."
          rows={4}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            revalidate({ title, message: e.target.value, audience });
          }}
          error={errors.message}
        />
        <SelectInput
          id="announcementAudience"
          label="Audience"
          placeholder="Select audience"
          options={audienceOptions}
          value={audience}
          onChange={(e) => {
            setAudience(e.target.value);
            revalidate({ title, message, audience: e.target.value });
          }}
          error={errors.audience}
        />

        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="secondary" onClick={resetAndClose}>
            Cancel
          </Button>
          <Button type="submit" loading={sendMutation.isPending}>
            Send announcement
          </Button>
        </div>
      </form>
    </Modal>
  );
}
