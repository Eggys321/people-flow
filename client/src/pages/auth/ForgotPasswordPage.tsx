import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { AuthLayout, Button, TextInput } from '@/components';
import { authService } from '@/services/authService';
import { fieldErrors, forgotPasswordSchema, type ForgotPasswordFormValues } from '@/validation';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof ForgotPasswordFormValues, string>>>({});

  const forgotPasswordMutation = useMutation({
    mutationFn: authService.forgotPassword,
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = forgotPasswordSchema.safeParse({ email });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    forgotPasswordMutation.mutate(result.data.email);
  }

  return (
    <AuthLayout>
      <div className="flex w-full max-w-100 flex-col gap-1.75">
        <h1 className="text-[26px] font-extrabold tracking-[-0.5px] text-text">Reset your password</h1>
        <p className="text-[14.5px] text-text-muted">
          Enter the email linked to your account and we&apos;ll send you a reset link
        </p>

        {forgotPasswordMutation.isSuccess ? (
          <p className="pt-5.25 text-[14.5px] text-text">
            If an account exists for <span className="font-semibold">{email}</span>, a reset link is on its way.
          </p>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1.75">
            <div className="pt-2.25">
              <TextInput
                id="email"
                label="Work email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => {
                  const next = e.target.value;
                  setEmail(next);
                  if (Object.keys(errors).length > 0) {
                    const result = forgotPasswordSchema.safeParse({ email: next });
                    setErrors(result.success ? {} : fieldErrors(result.error));
                  }
                }}
                error={errors.email}
              />
            </div>
            <div className="pt-3">
              <Button type="submit" fullWidth loading={forgotPasswordMutation.isPending}>
                Send reset link
              </Button>
            </div>
          </form>
        )}

        <p className="pt-3.75 text-center text-sm font-semibold text-success">
          <Link to="/login" className="cursor-pointer">
            Back to log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
