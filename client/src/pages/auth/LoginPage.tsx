import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { AuthLayout, Button, TextInput } from '@/components';
import { DEMO_ACCOUNTS, authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { fieldErrors, loginSchema, type LoginFormValues } from '@/validation';

export function LoginPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof LoginFormValues, string>>>({});

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (session) => {
      setUser(session.user);
      navigate(session.user.organizationId ? '/dashboard' : '/onboarding/organisation');
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    loginMutation.mutate(result.data);
  }

  function revalidate(next: { email: string; password: string }) {
    if (Object.keys(errors).length === 0) return;
    const result = loginSchema.safeParse(next);
    setErrors(result.success ? {} : fieldErrors(result.error));
  }

  function handleDemoLogin(account: (typeof DEMO_ACCOUNTS)[number]) {
    setEmail(account.email);
    setPassword(account.password);
    setErrors({});
    loginMutation.mutate({ email: account.email, password: account.password });
  }

  return (
    <AuthLayout>
      <div className="flex w-full max-w-100 flex-col gap-1.75">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1.75">
          <h1 className="text-[26px] font-extrabold tracking-[-0.5px] text-text">Welcome back</h1>
          <p className="text-[14.5px] text-text-muted">Log in to your PeopleFlow HR account.</p>

          <div className="flex flex-col gap-1.75 pt-2.25">
            <TextInput
              id="email"
              label="Work email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                revalidate({ email: e.target.value, password });
              }}
              error={errors.email}
            />
          </div>
          <div className="flex flex-col gap-1.75 pt-2.25">
            <TextInput
              id="password"
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                revalidate({ email, password: e.target.value });
              }}
              error={errors.password}
              rightSlot={
                <Link to="/forgot-password" className="cursor-pointer text-[13px] font-semibold text-success">
                  Forgot password?
                </Link>
              }
            />
          </div>

          {loginMutation.isError && <p className="pt-3 text-[13px] text-red-500">{loginMutation.error.message}</p>}

          <div className="pt-3">
            <Button type="submit" fullWidth loading={loginMutation.isPending}>
              Log in
            </Button>
          </div>

          <p className="pt-3.75 text-center text-sm text-text-muted">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="cursor-pointer font-semibold text-success">
              Sign up
            </Link>
          </p>
        </form>

        {/* Demo accounts for testing each role — mock-data phase only. */}
        <div className="mt-2 flex flex-col gap-2 rounded-xl border border-dashed border-border p-3.5">
          <p className="text-xs font-semibold uppercase tracking-[0.04em] text-text-muted-2">
            Demo accounts (click to sign in)
          </p>
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => handleDemoLogin(account)}
              className="flex cursor-pointer items-center justify-between rounded-lg border border-border bg-white px-3 py-2 text-left hover:border-primary"
            >
              <span className="flex flex-col">
                <span className="text-[13px] font-semibold text-text">{account.label}</span>
                <span className="text-xs text-text-muted">{account.email}</span>
              </span>
              <span className="text-[11px] font-semibold text-text-muted-2">password123</span>
            </button>
          ))}
        </div>
      </div>
    </AuthLayout>
  );
}
