import { Skeleton } from '@/components/Skeleton';

// Shown while the organization + dashboard summary queries (needed for
// DashboardLayout's sidebar) are in flight — mirrors dashboard/DashboardSkeleton's
// sidebar/header shell, with Employees-shaped content instead.
export function EmployeesSkeleton() {
  return (
    <div className="flex min-h-svh bg-surface-tint">
      <aside className="hidden w-64 shrink-0 flex-col gap-2 bg-sidebar-bg px-4 py-6 lg:flex">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <Skeleton className="size-8 rounded-[9px]" />
          <Skeleton className="h-5 w-24 rounded" />
        </div>
        <Skeleton className="mb-6 h-14 rounded-xl bg-white/10" />
        {Array.from({ length: 9 }).map((_, i) => (
          <Skeleton key={i} className="h-9 rounded-[11px] bg-white/5" />
        ))}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-border bg-white px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
          <Skeleton className="h-10 w-full max-w-md rounded-[11px]" />
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-9 w-32 rounded-full" />
          </div>
        </div>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-8 w-40 rounded" />
                <Skeleton className="h-4 w-72 rounded" />
              </div>
              <Skeleton className="h-11 w-36 rounded-[11px]" />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-11 flex-1 rounded-[10px]" />
              <Skeleton className="h-11 w-32 rounded-[10px]" />
              <Skeleton className="h-11 w-32 rounded-[10px]" />
              <Skeleton className="h-11 w-32 rounded-[10px]" />
            </div>
            <div className="rounded-2xl border border-border bg-white">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 border-b border-border-subtle px-5 py-4 last:border-b-0">
                  <Skeleton className="size-9 shrink-0 rounded-full" />
                  <Skeleton className="h-4 w-40 rounded" />
                  <Skeleton className="h-4 w-24 rounded" />
                  <Skeleton className="h-4 w-28 rounded" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
