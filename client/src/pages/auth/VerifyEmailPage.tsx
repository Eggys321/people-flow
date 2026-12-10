import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { AuthLayout, Button, CodeInput } from '@/components';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';

interface LocationState {
  pendingUserId: string;
  email: string;
}

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setUser = useAuthStore((s) => s.setUser);
  const state = location.state as LocationState | null;

  const [code, setCode] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const verifyMutation = useMutation({
    mutationFn: authService.verifyEmail,
    onSuccess: (session) => {
      setUser(session.user);
      navigate('/onboarding/organisation');
    },
  });

  const resendMutation = useMutation({
    mutationFn: authService.resendCode,
    onSuccess: () => setNotice('A new code has been sent (check the browser console for this mock).'),
  });

  if (!state?.pendingUserId) {
    return <Navigate to="/signup" replace />;
  }

  return (
    <AuthLayout>
      <div className="flex w-full max-w-100 flex-col gap-1.7">
        <h1 className="text-[26px] font-extrabold tracking-[-0.5px] text-text">Verify your email</h1>
        <p className="text-[14.5px] leading text-text-muted">
          We sent a 6-digit code to <span className="font-semibold text-text">{state.email}</span>. Enter it below to
          continue.
        </p>

        <div className="pb-2 pt-4">
          <CodeInput value={code} onChange={setCode} />
        </div>

        {verifyMutation.isError && <p className="text-[13px] text-red-500">{verifyMutation.error.message}</p>}
        {notice && <p className="text-[13px] text-success">{notice}</p>}

        <div className="pt-3">
          <Button
            fullWidth
            loading={verifyMutation.isPending}
            disabled={code.length !== 6}
            onClick={() => verifyMutation.mutate({ pendingUserId: state.pendingUserId, code })}
          >
            Verify email
          </Button>
        </div>

        <p className="pt-3.75 text-center text-sm text-text-muted">
          Didn&apos;t get a code?{' '}
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              resendMutation.mutate(state.pendingUserId);
            }}
            className="cursor-pointer font-semibold text-success"
          >
            Resend code
          </button>
        </p>
      </div>
    </AuthLayout>
  );
}
