import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { AuthLayout, Button, TextInput } from '@/components';
import { authService } from '@/services/authService';
import { fieldErrors, signUpSchema, type SignUpFormValues } from '@/validation';

export function SignUpPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof SignUpFormValues, string>>>({});

  const signUpMutation = useMutation({
    mutationFn: authService.signUp,
    onSuccess: ({ pendingUserId }) => {
      navigate('/verify-email', { state: { pendingUserId, email } });
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = signUpSchema.safeParse({ fullName, email, password, confirmPassword });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    signUpMutation.mutate(result.data);
  }

  // Once an error is showing, re-check on every keystroke so it clears the
  // moment that field (and any cross-field check, e.g. password match) passes
  // — not only on the next submit.
  function revalidate(next: { fullName: string; email: string; password: string; confirmPassword: string }) {
    if (Object.keys(errors).length === 0) return;
    const result = signUpSchema.safeParse(next);
    setErrors(result.success ? {} : fieldErrors(result.error));
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-100 flex-col gap-1.75">
        <h1 className="text-[26px] font-extrabold tracking-[-0.5px] text-text">Create your account</h1>
        <p className="text-[14.5px] text-text-muted">Start managing your team in minutes.</p>

        <div className="flex flex-col gap-1.75 pt-5.25">
          <TextInput
            id="fullName"
            label="Full name"
            placeholder="Grace Eze"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              revalidate({ fullName: e.target.value, email, password, confirmPassword });
            }}
            error={errors.fullName}
          />
        </div>
        <div className="flex flex-col gap-1.75 pt-2.25">
          <TextInput
            id="email"
            label="Work email"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              revalidate({ fullName, email: e.target.value, password, confirmPassword });
            }}
            error={errors.email}
          />
        </div>
        <div className="flex flex-col gap-1.75 pt-2.25">
          <TextInput
            id="password"
            label="Password"
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              revalidate({ fullName, email, password: e.target.value, confirmPassword });
            }}
            error={errors.password}
          />
          {!errors.password && (
            <p className="text-xs text-text-muted-2">
              At least 8 characters, with an uppercase letter, a lowercase letter, a number, and a symbol.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.75 pb-3.75 pt-2.25">
          <TextInput
            id="confirmPassword"
            label="Confirm password"
            type="password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              revalidate({ fullName, email, password, confirmPassword: e.target.value });
            }}
            error={errors.confirmPassword}
          />
        </div>

        {signUpMutation.isError && <p className="pb-2 text-[13px] text-red-500">{signUpMutation.error.message}</p>}

        <Button type="submit" fullWidth loading={signUpMutation.isPending}>
          Create account
        </Button>

        <p className="pt-3.75 text-center text-sm text-text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-success">
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
