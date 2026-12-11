import { Link } from 'react-router-dom';
import { Button } from '@/components';
import { IconPlus, IconUsers } from '@/components/icons/DashboardIcons';

// Shown in place of the search/filter bar + table when the org has zero
// employees at all (brand-new tenant, right after onboarding) — same
// illustration-card pattern as EmptyStateDashboard, scoped to just this
// section since the Employees page's own header/Add button stays visible
// either way. Distinct from the table's own "No employees match these
// filters" row, which still applies once there's at least one real employee.
export function EmptyStateEmployees() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-white p-10 text-center sm:p-14">
      <div className="flex size-14 items-center justify-center rounded-full bg-chip-green">
        <IconUsers className="size-6 text-success" />
      </div>
      <h2 className="text-lg font-bold tracking-[-0.3px] text-text">No employees yet</h2>
      <p className="max-w-80 text-sm text-text-muted">Add your first employee to get started</p>
      <Link to="/employees/new">
        <Button type="button" className="mt-1 flex items-center justify-center gap-2">
          <IconPlus className="size-4" />
          Add employee
        </Button>
      </Link>
    </div>
  );
}
