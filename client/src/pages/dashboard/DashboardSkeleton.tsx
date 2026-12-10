import { Skeleton } from '@/components/Skeleton';

// Shown while the organization + dashboard summary queries are in flight.
// Mirrors DashboardLayout/DashboardPage's actual structure and grid classes
// so there's no layout shift when the real content swaps in.
export function DashboardSkeleton() {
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
            <Skeleton className="h-36 rounded-2xl sm:h-32" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
              <Skeleton className="h-80 rounded-2xl" />
              <Skeleton className="h-80 rounded-2xl" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
