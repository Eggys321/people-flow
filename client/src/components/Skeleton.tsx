// Pulsing placeholder block — the building block for every loading skeleton
// in the app. Compose with size/shape utility classes, e.g.
// <Skeleton className="h-4 w-32 rounded" /> or <Skeleton className="size-10 rounded-full" />.
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-surface-tint-3 ${className}`} />;
}
