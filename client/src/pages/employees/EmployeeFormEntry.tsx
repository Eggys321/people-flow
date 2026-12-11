import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { EmployeeFormPage } from './EmployeeFormPage';

// Owner/hr_admin only, same split as EmployeesEntry.
export function EmployeeFormEntry() {
  const role = useAuthStore((s) => s.user?.role);
  if (role === 'owner' || role === 'hr_admin') return <EmployeeFormPage />;
  return <Navigate to="/dashboard" replace />;
}
