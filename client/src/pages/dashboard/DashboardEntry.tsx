import { useAuthStore } from '@/store/authStore';
import { DashboardPage } from './DashboardPage';
import { EmployeeHomePage } from './EmployeeHomePage';

// /dashboard renders different content per role rather than redirecting
// elsewhere — owner/hr_admin get the real dashboard, employee gets a
// placeholder home screen (its own design is pending).
export function DashboardEntry() {
  const role = useAuthStore((s) => s.user?.role);
  if (role === 'owner' || role === 'hr_admin') return <DashboardPage />;
  return <EmployeeHomePage />;
}
