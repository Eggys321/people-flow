import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { ActivityCategory, ActivityLogEntry, DashboardStats } from '@people-flow/shared';
import { DashboardLayout, SendAnnouncementModal, StatusBadge } from '@/components';
import {
  IconBriefcase,
  IconCalendar,
  IconClock,
  IconFileText,
  IconMegaphone,
  IconTrendingUp,
  IconUser,
  IconUsers,
} from '@/components/icons/DashboardIcons';
import { CATEGORY_STYLE, formatNgn, timeAgo } from '@/lib/activityDisplay';
import { dashboardService } from '@/services/dashboardService';
import { organizationService } from '@/services/organizationService';
import { useAuthStore } from '@/store/authStore';
import { DashboardSkeleton } from './DashboardSkeleton';
import { EmptyStateDashboard } from './EmptyStateDashboard';

type Tab = 'all' | ActivityCategory;
const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'employees', label: 'Employees' },
  { key: 'recruitment', label: 'Recruitment' },
  { key: 'leave', label: 'Leave' },
];

function buildStatCards(stats: DashboardStats) {
  const activeShare = stats.totalEmployees > 0 ? Math.round((stats.activeEmployees / stats.totalEmployees) * 100) : 0;
  return [
    {
      label: 'Total Employees',
      value: stats.totalEmployees,
      icon: IconUsers,
      chipBg: 'bg-chip-green',
      iconColor: 'text-success',
      trend: `+${stats.newEmployeesThisMonth} this month`,
      trendTone: 'up' as const,
    },
    {
      label: 'Active Employees',
      value: stats.activeEmployees,
      icon: IconUser,
      chipBg: 'bg-chip-blue',
      iconColor: 'text-status-review-text',
      trend: `${activeShare}% of workforce`,
      trendTone: 'neutral' as const,
    },
    {
      label: 'Open Vacancies',
      value: stats.openVacancies,
      icon: IconBriefcase,
      chipBg: 'bg-chip-purple',
      iconColor: 'text-chip-purple-text',
      trend: `+${stats.vacanciesPublishedToday} published today`,
      trendTone: 'up' as const,
    },
    {
      label: 'Pending Leave',
      value: stats.pendingLeaveRequests,
      icon: IconClock,
      chipBg: 'bg-chip-yellow',
      iconColor: 'text-chip-yellow-text',
      trend: 'awaiting approval',
      trendTone: 'neutral' as const,
    },
    {
      label: 'On Leave Now',
      value: stats.onLeaveNow,
      icon: IconCalendar,
      chipBg: 'bg-chip-teal',
      iconColor: 'text-success-alt',
      trend: 'Currently out',
      trendTone: 'dot' as const,
    },
  ];
}

function ActivityRow({ entry }: { entry: ActivityLogEntry }) {
  const style = CATEGORY_STYLE[entry.category];
  const meta = [timeAgo(entry.createdAt), entry.detail, entry.actorName ? `by ${entry.actorName}` : null]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="flex items-start gap-3 border-b border-border-subtle py-3.5 last:border-b-0">
      <div className={`flex size-10 shrink-0 items-center justify-center rounded-[11px] ${style.chipBg}`}>
        <style.icon className={`size-4.5 ${style.iconColor}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14.5px] font-semibold text-text">{entry.title}</p>
        <p className="truncate text-[12.5px] text-text-muted">{meta}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 pt-0.5">
        {typeof entry.amountNgn === 'number' && (
          <span className="text-[13.5px] font-bold text-text">{formatNgn(entry.amountNgn)}</span>
        )}
        {entry.statusTag && <StatusBadge tag={entry.statusTag} />}
      </div>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [tab, setTab] = useState<Tab>('all');
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);

  const organizationId = user!.organizationId!;

  const { data: org } = useQuery({
    queryKey: ['organization', organizationId],
    queryFn: () => organizationService.getById(organizationId),
  });
  const { data: summary } = useQuery({
    queryKey: ['dashboardSummary', organizationId],
    queryFn: () => dashboardService.getSummary(organizationId),
  });

  async function handleSignOut() {
    await logout();
    navigate('/login');
  }

  if (!org || !summary) {
    return <DashboardSkeleton />;
  }

  if (summary.stats.totalEmployees === 0) {
    return (
      <DashboardLayout user={user!} org={org} stats={summary.stats} onSignOut={handleSignOut}>
        <EmptyStateDashboard />
      </DashboardLayout>
    );
  }

  const firstName = user!.fullName.split(' ')[0];
  const statCards = buildStatCards(summary.stats);
  const activity =
    tab === 'all' ? summary.recentActivity : summary.recentActivity.filter((entry) => entry.category === tab);

  return (
    <DashboardLayout user={user!} org={org} stats={summary.stats} onSignOut={handleSignOut}>
      <div className="flex flex-col gap-6">
        {/* Welcome banner */}
        <div
          className="relative overflow-hidden rounded-2xl px-6 py-7 sm:px-9 sm:py-9"
          style={{ backgroundImage: 'linear-gradient(120deg, #1e3524 0%, #152418 100%)' }}
        >
          <div className="pointer-events-none absolute bottom-0 right-6 hidden items-end gap-1.5 opacity-40 sm:flex">
            {[14, 22, 30, 24, 38, 46].map((h, i) => (
              <div key={i} className="w-3.5 rounded-t-sm bg-primary" style={{ height: `${h}px` }} />
            ))}
          </div>
          <h1 className="text-2xl font-extrabold tracking-[-0.5px] text-white sm:text-[26px]">
            Welcome back, {firstName}.
          </h1>
          <p className="relative mt-2 max-w-125 text-[14.5px] text-[#cfe0cf]">
            Here&apos;s what&apos;s happening across your organisation today — new applications, pending leave, and
            onboarding all in one place.
          </p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {statCards.map((card) => (
            <div key={card.label} className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-5">
              <div className={`flex size-10 items-center justify-center rounded-[11px] ${card.chipBg}`}>
                <card.icon className={`size-5 ${card.iconColor}`} />
              </div>
              <div>
                <p className="text-[13.5px] text-text-muted">{card.label}</p>
                <p className="text-[28px] font-extrabold tracking-[-0.5px] text-text">{card.value}</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-semibold">
                {card.trendTone === 'up' && (
                  <>
                    <IconTrendingUp className="size-3.5 text-success" />
                    <span className="text-success">{card.trend}</span>
                  </>
                )}
                {card.trendTone === 'dot' && (
                  <>
                    <span className="size-1.5 rounded-full bg-success-alt" />
                    <span className="text-success-alt">{card.trend}</span>
                  </>
                )}
                {card.trendTone === 'neutral' && <span className="text-text-muted-2">— {card.trend}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Quick actions + Recent activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5">
            <h2 className="text-lg font-bold tracking-[-0.3px] text-text">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/employees/new"
                className="flex cursor-pointer flex-col gap-2.5 rounded-[13px] border border-border p-4 hover:border-primary"
              >
                <div className="flex size-9 items-center justify-center rounded-[10px] bg-chip-green">
                  <IconUser className="size-4.5 text-success" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-text">Add Employee</p>
                  <p className="text-xs text-text-muted">Create a new staff record</p>
                </div>
              </Link>
              <Link
                to="/jobs/new"
                className="flex cursor-pointer flex-col gap-2.5 rounded-[13px] border border-border p-4 hover:border-primary"
              >
                <div className="flex size-9 items-center justify-center rounded-[10px] bg-chip-purple">
                  <IconBriefcase className="size-4.5 text-chip-purple-text" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-text">Post a Job</p>
                  <p className="text-xs text-text-muted">Publish a new vacancy</p>
                </div>
              </Link>
              <Link
                to="/applications"
                className="flex cursor-pointer flex-col gap-2.5 rounded-[13px] border border-border p-4 hover:border-primary"
              >
                <div className="flex size-9 items-center justify-center rounded-[10px] bg-chip-blue">
                  <IconFileText className="size-4.5 text-status-review-text" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-text">Review Applications</p>
                  <p className="text-xs text-text-muted">{summary.stats.applicationsInPipeline} waiting in the pipeline</p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setAnnouncementModalOpen(true)}
                className="flex cursor-pointer flex-col gap-2.5 rounded-[13px] border border-border p-4 text-left hover:border-primary"
              >
                <div className="flex size-9 items-center justify-center rounded-[10px] bg-chip-yellow">
                  <IconMegaphone className="size-4.5 text-chip-yellow-text" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-text">Send Announcement</p>
                  <p className="text-xs text-text-muted">Broadcast to your team</p>
                </div>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold tracking-[-0.3px] text-text">Recent Activity</h2>
              <div className="flex gap-1 overflow-x-auto rounded-[10px] bg-surface-tint-3 p-1">
                {TABS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                      tab === t.key ? 'bg-white text-text shadow-sm' : 'text-text-muted'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col">
              {activity.length === 0 ? (
                <p className="py-6 text-center text-sm text-text-muted">No activity in this category yet.</p>
              ) : (
                activity.map((entry) => <ActivityRow key={entry.id} entry={entry} />)
              )}
            </div>

            <Link to="/activity-log" className="cursor-pointer text-sm font-semibold text-success">
              View full activity log →
            </Link>
          </div>
        </div>
      </div>

      <SendAnnouncementModal
        organizationId={organizationId}
        open={announcementModalOpen}
        onClose={() => setAnnouncementModalOpen(false)}
      />
    </DashboardLayout>
  );
}
