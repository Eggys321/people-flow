// Shared presentation for Employee — used by the Employees list today, and by
// the employee profile page once it's built (same colored-avatar/status-badge
// look there too).
import type { EmployeeStatus, WorkArrangement } from '@people-flow/shared';

export const EMPLOYEE_STATUS_STYLE: Record<EmployeeStatus, { label: string; chipBg: string; chipText: string }> = {
  active: { label: 'Active', chipBg: 'bg-chip-green', chipText: 'text-success' },
  on_leave: { label: 'On leave', chipBg: 'bg-chip-yellow', chipText: 'text-chip-yellow-text' },
  invited: { label: 'Invited', chipBg: 'bg-status-review-bg', chipText: 'text-status-review-text' },
  suspended: { label: 'Suspended', chipBg: 'bg-red-50', chipText: 'text-red-500' },
  exited: { label: 'Exited', chipBg: 'bg-surface-tint-3', chipText: 'text-text-muted' },
};

export const ARRANGEMENT_LABEL: Record<WorkArrangement, string> = {
  onsite: 'On-site',
  hybrid: 'Hybrid',
  remote: 'Remote',
};

const AVATAR_PALETTE = [
  'bg-indigo-500',
  'bg-emerald-500',
  'bg-purple-500',
  'bg-amber-500',
  'bg-teal-500',
  'bg-blue-500',
  'bg-pink-500',
  'bg-cyan-600',
];

// Stable per employee (hashes the id, not random) so a given employee's
// avatar color doesn't change across reloads or re-renders.
export function avatarColorFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

export function formatEmployeeDate(iso: string | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
