import type { ActivityStatusTag } from '@people-flow/shared';

const VARIANTS: Record<ActivityStatusTag, string> = {
  created: 'bg-primary text-primary-text-on',
  paid: 'bg-primary text-primary-text-on',
  pending: 'bg-surface-tint-3 text-text-muted',
  review: 'bg-status-review-bg text-status-review-text',
};

const LABELS: Record<ActivityStatusTag, string> = {
  created: 'CREATED',
  paid: 'PAID',
  pending: 'PENDING',
  review: 'REVIEW',
};

export function StatusBadge({ tag }: { tag: ActivityStatusTag }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-[20px] px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] ${VARIANTS[tag]}`}
    >
      {LABELS[tag]}
    </span>
  );
}
