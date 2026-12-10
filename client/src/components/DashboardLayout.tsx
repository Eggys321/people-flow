import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { DashboardStats, Organization, User } from '@people-flow/shared';
import {
  IconBarChart,
  IconBriefcase,
  IconBuilding,
  IconCalendar,
  IconClipboardCheck,
  IconCreditCard,
  IconFileText,
  IconGlobe,
  IconGrid,
  IconHeadset,
  IconHelpCircle,
  IconLogOut,
  IconMenu,
  IconPlus,
  IconSettings,
  IconUsers,
  IconX,
} from '@/components/icons/DashboardIcons';
import { GlobalSearch } from './GlobalSearch';
import { NotificationPanel } from './NotificationPanel';
import { UserMenu } from './UserMenu';
import chevronDown from '@/assets/icons/chevron-down.svg';

// Dashboard-area shell: sidebar + header, reused by every owner/hr_admin page
// behind /dashboard (only the Dashboard screen exists so far — other nav
// items point at their eventual routes and fall through to NotFoundPage until
// those screens are built, same pattern as everywhere else in the app).

const ROLE_PILL_LABEL: Record<'owner' | 'hr_admin', string> = { owner: 'Owner', hr_admin: 'HR Admin' };

interface NavItem {
  label: string;
  path: string;
  icon: (props: { className?: string }) => ReactNode;
  countKey?: keyof Pick<DashboardStats, 'totalEmployees' | 'openVacancies' | 'applicationsInPipeline' | 'pendingLeaveRequests'>;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: IconGrid },
  { label: 'Employees', path: '/employees', icon: IconUsers, countKey: 'totalEmployees' },
  { label: 'Departments', path: '/departments', icon: IconBuilding },
  { label: 'Jobs', path: '/jobs', icon: IconBriefcase, countKey: 'openVacancies' },
  { label: 'Applications', path: '/applications', icon: IconFileText, countKey: 'applicationsInPipeline' },
  { label: 'Careers Page', path: '/careers-page', icon: IconGlobe },
  { label: 'Onboarding', path: '/employee-onboarding', icon: IconClipboardCheck },
  { label: 'Leave', path: '/leave', icon: IconCalendar, countKey: 'pendingLeaveRequests' },
  { label: 'Billing', path: '/billing', icon: IconCreditCard },
  { label: 'Activity Log', path: '/activity-log', icon: IconBarChart },
  { label: 'Settings', path: '/settings', icon: IconSettings },
];

function SidebarContent({
  org,
  stats,
  role,
  currentPath,
  onSignOut,
  onNavigate,
}: {
  org: Organization;
  stats: DashboardStats;
  role: 'owner' | 'hr_admin';
  currentPath: string;
  onSignOut: () => void;
  onNavigate?: () => void;
}) {
  const planLabel = org.plan.charAt(0).toUpperCase() + org.plan.slice(1);

  return (
    <div className="flex h-full flex-col">
      {/* flex-wrap, not justify-between on a single line — the wordmark is the
          brand and must never shrink/truncate to make room for the role pill.
          "Owner" is short enough to always share the row, but "HR Admin" can
          be too wide at narrow widths; ml-auto on the pill keeps it flush
          right either way, and it simply drops to its own line (still right
          aligned) rather than squeezing the logo or wrapping mid-word. */}
      <Link to="/dashboard" onClick={onNavigate} className="flex flex-wrap items-center gap-x-2 gap-y-1.5 px-2 pb-6">
        <span className="flex shrink-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-primary">
            <span className="text-lg font-extrabold text-primary-text-on">P</span>
          </span>
          <span className="text-lg font-extrabold tracking-[-0.3px] text-white">
            People<span className="text-primary">Flow</span>
          </span>
        </span>
        <span className="ml-auto shrink-0 whitespace-nowrap rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-sidebar-text-inactive">
          {ROLE_PILL_LABEL[role]}
        </span>
      </Link>

      <div className="mb-6 flex items-center gap-3 rounded-xl bg-sidebar-card-bg px-3.5 py-3">
        {org.logoUrl ? (
          <img src={org.logoUrl} alt="" className="size-9 shrink-0 rounded-lg object-cover" />
        ) : (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/20 font-work-sans text-sm font-bold text-primary">
            {org.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-work-sans text-sm font-bold text-white">{org.name}</span>
          <span className="truncate text-xs text-sidebar-text-inactive">{planLabel} plan</span>
        </div>
        <img src={chevronDown} alt="" className="h-2 w-3 shrink-0 opacity-70" />
      </div>

      <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-[1.3px] text-sidebar-text-faint">
        Workspace
      </p>

      <nav className="flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const active = item.path === '/dashboard' ? currentPath === '/dashboard' : currentPath.startsWith(item.path);
          const count = item.countKey ? stats[item.countKey] : undefined;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-[11px] px-3 py-2.5 text-sm font-medium transition-colors ${
                active ? 'bg-primary text-primary-text-on font-semibold' : 'text-sidebar-text-inactive hover:bg-white/5'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <item.icon className="size-4.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof count === 'number' && count > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    active ? 'bg-primary-text-on/15 text-primary-text-on' : 'bg-white/10 text-sidebar-text-inactive'
                  }`}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <Link
        to="/employees/new"
        onClick={onNavigate}
        className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-[11px] bg-white px-4 py-2.5 font-arial text-sm font-bold text-sidebar-bg hover:opacity-90"
      >
        <IconPlus className="size-4" />
        New Employee
      </Link>

      {/* A fixed gap, not mt-auto — mt-auto stretches to consume however much
          space is left in the sidebar's container, which on a real monitor
          (the aside is now a true h-svh, often 800-1000px+) is far more than
          the modest, constant gap shown in the design. A fixed margin matches
          the design on any screen size and can't vary with viewport height. */}
      <div className="mt-28 flex flex-col gap-0.5 border-t border-white/10 pt-4">
        <Link
          to="/support"
          onClick={onNavigate}
          className="flex cursor-pointer items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-sm font-medium text-sidebar-text-inactive hover:bg-white/5"
        >
          <IconHeadset className="size-4.5 shrink-0" />
          Support
        </Link>
        <button
          onClick={onSignOut}
          className="flex cursor-pointer items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-left text-sm font-medium text-sidebar-text-inactive hover:bg-white/5"
        >
          <IconLogOut className="size-4.5 shrink-0" />
          Sign out
        </button>
      </div>
    </div>
  );
}

export function DashboardLayout({
  user,
  org,
  stats,
  onSignOut,
  children,
}: {
  user: User;
  org: Organization;
  stats: DashboardStats;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const role = user.role as 'owner' | 'hr_admin';

  return (
    <div className="flex min-h-svh bg-surface-tint">
      {/* Desktop sidebar — sticky + its own fixed viewport height, so the gap
          above Support/Sign out (pinned via SidebarContent's `mt-auto`) stays
          consistent regardless of how tall the main content is. Without this,
          the aside is a plain flex item that stretches to match whatever the
          main column's height grows to (align-items: stretch default), so a
          short page (e.g. the empty-state dashboard) and a tall one (lots of
          activity rows) end up with visibly different sidebar heights, and
          therefore different gaps — not a layout bug in SidebarContent itself. */}
      <aside className="hidden w-64 shrink-0 flex-col overflow-x-hidden overflow-y-auto bg-sidebar-bg px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-svh">
        <SidebarContent org={org} stats={stats} role={role} currentPath={location.pathname} onSignOut={onSignOut} />
      </aside>

      {/* Mobile/tablet drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 cursor-pointer bg-black/40"
          />
          <aside className="relative flex w-72 max-w-[85vw] flex-col overflow-x-hidden overflow-y-auto bg-sidebar-bg px-4 py-6">
            <button
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-3 flex size-8 cursor-pointer items-center justify-center rounded-full text-sidebar-text-inactive hover:bg-white/10"
            >
              <IconX className="size-4.5" />
            </button>
            <SidebarContent
              org={org}
              stats={stats}
              role={role}
              currentPath={location.pathname}
              onSignOut={onSignOut}
              onNavigate={() => setDrawerOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile/tablet top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-text-muted hover:bg-surface-tint"
            >
              <IconMenu className="size-5" />
            </button>
            <span className="text-lg font-extrabold tracking-[-0.3px] text-text">
              People<span className="text-primary">Flow</span>
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <NotificationPanel organizationId={org.id} />
            <UserMenu user={user} onSignOut={onSignOut} compact />
          </div>
        </div>

        {/* Header: search + icons */}
        <div className="flex flex-col gap-3 border-b border-border bg-white px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-4">
          <GlobalSearch organizationId={org.id} className="lg:max-w-md" />

          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <NotificationPanel organizationId={org.id} />
            <button
              aria-label="Help"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-border text-text-muted hover:bg-surface-tint"
            >
              <IconHelpCircle className="size-4.5" />
            </button>
            <UserMenu user={user} onSignOut={onSignOut} />
          </div>
        </div>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

