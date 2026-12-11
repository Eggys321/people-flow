import type { ReactNode } from 'react';
import type { LeaveRequest, LeaveStatus, LeaveType } from '@people-flow/shared';
import { IconCalendar, IconHeart, IconSmile, IconFileText } from '@/components/icons/DashboardIcons';

export const LEAVE_TYPE_LABEL: Record<LeaveType, string> = {
  annual: 'Annual Leave',
  sick: 'Sick Leave',
  compassionate: 'Compassionate Leave',
  unpaid: 'Unpaid Leave',
};

export const LEAVE_TYPE_ICON: Record<LeaveType, (props: { className?: string }) => ReactNode> = {
  annual: IconCalendar,
  sick: IconHeart,
  compassionate: IconSmile,
  unpaid: IconFileText,
};

export const LEAVE_STATUS_STYLE: Record<LeaveStatus, { label: string; chipBg: string; chipText: string }> = {
  approved: { label: 'Approved', chipBg: 'bg-chip-green', chipText: 'text-success' },
  pending: { label: 'Pending', chipBg: 'bg-chip-yellow', chipText: 'text-chip-yellow-text' },
  rejected: { label: 'Rejected', chipBg: 'bg-red-50', chipText: 'text-red-500' },
};

// Day-span is computed, not stored — "22 Dec" minus "15 Dec" reads as 7 days
// (end exclusive), matching the design; a same-day request is 0 nights but
// still shown as "1 Day" for a single-day leave (max with 1).
export function leaveDayCount(request: Pick<LeaveRequest, 'startDate' | 'endDate'>): number {
  const start = new Date(request.startDate).getTime();
  const end = new Date(request.endDate).getTime();
  return Math.max(1, Math.round((end - start) / 86_400_000));
}
