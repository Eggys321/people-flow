// Shared presentation for ActivityLogEntry — used by both the Dashboard's
// Recent Activity panel and the header's Notifications panel (same event
// stream, see shared/'s ActivityLogEntry doc comment).
import type { ActivityCategory } from '@people-flow/shared';
import {
  IconCalendar,
  IconClipboardCheck,
  IconCreditCard,
  IconFileText,
  IconMegaphone,
  IconUser,
} from '@/components/icons/DashboardIcons';

export const CATEGORY_STYLE: Record<ActivityCategory, { icon: typeof IconUser; chipBg: string; iconColor: string }> =
  {
    employees: { icon: IconUser, chipBg: 'bg-chip-green', iconColor: 'text-success' },
    recruitment: { icon: IconFileText, chipBg: 'bg-chip-blue', iconColor: 'text-status-review-text' },
    leave: { icon: IconCalendar, chipBg: 'bg-chip-yellow', iconColor: 'text-chip-yellow-text' },
    billing: { icon: IconCreditCard, chipBg: 'bg-chip-green', iconColor: 'text-success' },
    payroll: { icon: IconFileText, chipBg: 'bg-chip-purple', iconColor: 'text-chip-purple-text' },
    onboarding: { icon: IconClipboardCheck, chipBg: 'bg-chip-teal', iconColor: 'text-success-alt' },
    announcement: { icon: IconMegaphone, chipBg: 'bg-chip-yellow', iconColor: 'text-chip-yellow-text' },
  };

export function timeAgo(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function formatNgn(amount: number) {
  return `₦${amount.toLocaleString('en-NG')}`;
}
