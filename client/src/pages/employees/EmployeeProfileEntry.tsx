import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { EmployeeProfilePage } from './EmployeeProfilePage';

// Owner/hr_admin only, same split as EmployeesEntry.
export function EmployeeProfileEntry() {
  const role = useAuthStore((s) => s.user?.role);
  if (role === 'owner' || role === 'hr_admin') return <EmployeeProfilePage />;
  return <Navigate to="/dashboard" replace />;
}
