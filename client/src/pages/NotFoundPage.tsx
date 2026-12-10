import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

export function NotFoundPage() {
  const { isAuthenticated, user } = useAuthStore();
  const homeHref = isAuthenticated ? (user?.organizationId ? '/dashboard' : '/onboarding/organisation') : '/login';

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-white px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl bg-primary">
        <span className="text-[22px] font-extrabold text-primary-text-on">P</span>
      </div>
      <h1 className="text-[64px] font-extrabold leading-none tracking-[-1px] text-text">404</h1>
      <p className="max-w-90 text-[15px] text-text-muted">
        We couldn&apos;t find the page you&apos;re looking for. It may have been moved or doesn&apos;t exist.
      </p>
      <Link
        to={homeHref}
        className="cursor-pointer rounded-[11px] bg-primary px-6 py-3 text-[14.5px] font-bold text-primary-text-on"
      >
        Take me back
      </Link>
    </div>
  );
}
