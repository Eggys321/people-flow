import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { EmployeesPage } from './EmployeesPage';

// Owner/hr_admin only, same split as DashboardEntry — an 'employee' role
// doesn't manage the staff roster, so send them back to their own home screen
// instead of showing a broken or inappropriate page.
export function EmployeesEntry() {
  const role = useAuthStore((s) => s.user?.role);
  if (role === 'owner' || role === 'hr_admin') return <EmployeesPage />;
  return <Navigate to="/dashboard" replace />;
}
