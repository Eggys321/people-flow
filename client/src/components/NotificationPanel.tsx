import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { IconBell } from '@/components/icons/DashboardIcons';
import { Skeleton } from '@/components/Skeleton';
import { useClickOutside } from '@/hooks/useClickOutside';
import { CATEGORY_STYLE, timeAgo } from '@/lib/activityDisplay';
import { notificationService } from '@/services/notificationService';

export function NotificationPanel({ organizationId }: { organizationId: string }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const queryKey = ['notifications', organizationId];

  const { data: notifications = [], isLoading } = useQuery({
    queryKey,
    queryFn: () => notificationService.list(organizationId),
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationService.markAllRead(organizationId),
    onSuccess: (updated) => queryClient.setQueryData(queryKey, updated),
  });

  const hasUnread = notifications.some((n) => !n.read);
  useClickOutside(containerRef, () => setOpen(false), open);

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative flex size-9 cursor-pointer items-center justify-center rounded-full border border-border text-text-muted hover:bg-surface-tint"
      >
        <IconBell className="size-4.5" />
        {hasUnread && <span className="absolute right-2 top-2 size-1.5 rounded-full bg-success" />}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-18 z-50 overflow-hidden rounded-2xl border border-border bg-white shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-90 sm:max-w-[90vw]">
          <div className="flex items-center justify-between px-4 py-3.5">
            <p className="text-[15px] font-bold text-text">Notifications</p>
            <button
              onClick={() => markAllReadMutation.mutate()}
              disabled={!hasUnread || markAllReadMutation.isPending}
              className="cursor-pointer text-[13px] font-semibold text-success disabled:cursor-not-allowed disabled:opacity-50"
            >
              Mark all as read
            </button>
          </div>

          <div className="max-h-100 overflow-y-auto">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-start gap-3 border-t border-border-subtle px-4 py-3 first:border-t-0">
                  <Skeleton className="size-9 shrink-0 rounded-[10px]" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <Skeleton className="h-3.5 w-3/4 rounded" />
                    <Skeleton className="h-3 w-1/2 rounded" />
                  </div>
                </div>
              ))
            ) : notifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-text-muted">No notifications yet.</p>
            ) : (
              notifications.map((n) => {
                const style = CATEGORY_STYLE[n.category];
                const meta = [timeAgo(n.createdAt), n.detail, n.actorName ? `by ${n.actorName}` : null]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <div key={n.id} className="flex items-start gap-3 border-t border-border-subtle px-4 py-3">
                    <div className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${style.chipBg}`}>
                      <style.icon className={`size-4 ${style.iconColor}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-text">{n.title}</p>
                      <p className="truncate text-xs text-text-muted">{meta}</p>
                    </div>
                    {!n.read && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-success" />}
                  </div>
                );
              })
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="block cursor-pointer bg-surface-tint px-4 py-3 text-center text-[13px] font-semibold text-success"
          >
            View all notifications →
          </Link>
        </div>
      )}
    </div>
  );
}
