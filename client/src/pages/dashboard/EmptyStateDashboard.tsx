import { Link } from 'react-router-dom';
import { Button } from '@/components';
import {
  IconActivity,
  IconBriefcase,
  IconCalendar,
  IconUser,
  IconUsers,
} from '@/components/icons/DashboardIcons';

// Shown instead of the normal DashboardPage content when the org has zero
// employees (a brand-new tenant that just finished onboarding) — see
// DashboardPage's totalEmployees === 0 branch.

const EMPTY_STAT_CARDS = [
  { label: 'Total Employees', icon: IconUsers, chipBg: 'bg-chip-green', iconColor: 'text-success', empty: 'No employees yet' },
  { label: 'Active Employees', icon: IconUser, chipBg: 'bg-chip-blue', iconColor: 'text-status-review-text', empty: 'No active sessions' },
  { label: 'Open Vacancies', icon: IconBriefcase, chipBg: 'bg-chip-purple', iconColor: 'text-chip-purple-text', empty: 'No published jobs' },
  { label: 'Pending Leave', icon: IconCalendar, chipBg: 'bg-chip-yellow', iconColor: 'text-chip-yellow-text', empty: 'No requests' },
];

export function EmptyStateDashboard() {
  return (
    <div className="flex flex-col gap-6">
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
          Welcome to PeopleFlow.
        </h1>
        <p className="relative mt-2 max-w-125 text-[14.5px] text-[#cfe0cf]">
          Get started by adding your first employee and setting up your organisation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {EMPTY_STAT_CARDS.map((card) => (
          <div key={card.label} className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-5">
            <div className={`flex size-10 items-center justify-center rounded-[11px] ${card.chipBg}`}>
              <card.icon className={`size-5 ${card.iconColor}`} />
            </div>
            <div>
              <p className="text-[13.5px] text-text-muted">{card.label}</p>
              <p className="text-[28px] font-extrabold tracking-[-0.5px] text-text">0</p>
            </div>
            <span className="text-xs font-semibold text-text-muted-2">{card.empty}</span>
          </div>
        ))}
      </div>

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
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-white p-8 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-chip-green">
            <IconActivity className="size-6 text-success" />
          </div>
          <h2 className="text-lg font-bold tracking-[-0.3px] text-text">No activity yet</h2>
          <p className="max-w-80 text-sm text-text-muted">
            Add your first employee to get started with leaves, department structure, and jobs.
          </p>
          <Link to="/employees/new">
            <Button type="button" className="mt-1">
              Add employee
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
