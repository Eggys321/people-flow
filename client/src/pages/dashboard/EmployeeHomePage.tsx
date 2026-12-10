import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

// Placeholder home screen for the 'employee' role — the owner/hr_admin
// Dashboard screen is intentionally not shown to employees (see
// docs/api-contract.md's Dashboard section). Swap this out once the
// employee-facing designs are provided.
export function EmployeeHomePage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  async function handleSignOut() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-white px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl bg-primary">
        <span className="text-[22px] font-extrabold text-primary-text-on">P</span>
      </div>
      <h1 className="text-[28px] font-extrabold tracking-[-0.5px] text-text">Welcome, {user?.fullName}.</h1>
      <p className="max-w-105 text-[15px] text-text-muted">
        Your employee home screen is coming soon — this will be its own design, separate from the admin dashboard.
      </p>
      <button onClick={handleSignOut} className="cursor-pointer text-sm font-semibold text-success">
        Sign out
      </button>
    </div>
  );
}
