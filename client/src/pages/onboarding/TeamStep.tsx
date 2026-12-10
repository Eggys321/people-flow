import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { PLAN_LIMITS, PLAN_PRICES_NGN, type Invite } from '@people-flow/shared';
import { Button, OnboardingLayout } from '@/components';
import { onboardingService } from '@/services/onboardingService';
import { useAuthStore } from '@/store/authStore';
import { inviteSchema, teamSchema } from '@/validation';
import type { RefundOutcome } from './PlanStep';

const PLAN_LABEL: Record<string, string> = { starter: 'Starter', growth: 'Growth', business: 'Business' };

function formatPrice(plan: keyof typeof PLAN_PRICES_NGN) {
  return `₦${PLAN_PRICES_NGN[plan] / 1000}k`;
}

// This step only ever invites HR admins — not general employees (those are
// invited later from the Employees screen) — so every row's role is always
// 'hr_admin', with no per-row role picker. One blank row by default; every
// plan allows at least one HR admin.
const EMPTY_INVITES: Invite[] = [{ email: '', role: 'hr_admin' }];

export function TeamStep() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, setUser } = useAuthStore();
  const [invites, setInvites] = useState<Invite[]>(EMPTY_INVITES);
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  // Set only when PlanStep just refunded (or tried to refund) a previous
  // plan's payment — read once from navigate() state, not persisted, so it
  // only shows right after that happens and disappears on any later visit.
  const [refundOutcome, setRefundOutcome] = useState<RefundOutcome | undefined>(
    (location.state as { refundOutcome?: RefundOutcome } | null)?.refundOutcome
  );

  const { data: draft } = useQuery({
    queryKey: ['onboardingDraft', user?.id],
    queryFn: () => onboardingService.getDraft(user!.id),
    enabled: !!user,
  });

  useEffect(() => {
    if (draft?.invites?.length) setInvites(draft.invites);
  }, [draft]);

  // draft.plan is always set by the time this step is reachable (RequireOnboardingStep
  // gates step 4 behind Plan completing) — the fallback is just defensive.
  const maxHrAdmins = draft?.plan ? PLAN_LIMITS[draft.plan].maxHrAdmins : PLAN_LIMITS.starter.maxHrAdmins;
  // Every row is an HR admin invite (see EMPTY_INVITES above), so the count is just the row count.
  const hrAdminCapReached = invites.length >= maxHrAdmins;

  const finishMutation = useMutation({
    mutationFn: async () => {
      const validInvites = invites.filter((inv) => inv.email.trim().length > 0);
      await onboardingService.updateDraft(user!.id, { invites: validInvites, step: 4 });
      return onboardingService.complete(user!.id);
    },
    onSuccess: (org) => {
      setUser({ ...user!, organizationId: org.id });
      navigate('/dashboard');
    },
  });

  function updateInvite(index: number, patch: Partial<Invite>) {
    const nextInvite = { ...invites[index], ...patch };
    setInvites((prev) => prev.map((inv, i) => (i === index ? nextInvite : inv)));

    // Once that row has shown an error, clear it the moment the row becomes valid.
    if (rowErrors[index]) {
      const result = inviteSchema.safeParse(nextInvite);
      if (result.success) {
        setRowErrors((prev) => {
          const next = { ...prev };
          delete next[index];
          return next;
        });
      }
    }
  }

  function handleFinishClick() {
    const result = teamSchema.safeParse({ invites });
    if (!result.success) {
      const byIndex: Record<number, string> = {};
      for (const issue of result.error.issues) {
        const [, indexStr] = issue.path; // path: ['invites', index, 'email']
        if (typeof indexStr === 'number') byIndex[indexStr] = issue.message;
      }
      setRowErrors(byIndex);
      return;
    }
    setRowErrors({});
    finishMutation.mutate();
  }

  async function handleSignOut() {
    await logout();
    navigate('/login');
  }

  return (
    <OnboardingLayout currentStep={4} onSignOut={handleSignOut}>
      <div className="flex flex-col gap-6">
        {refundOutcome && (
          <div
            className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-[13px] ${
              refundOutcome.succeeded ? 'border-success/30 bg-success/10 text-success' : 'border-red-200 bg-red-50 text-red-500'
            }`}
          >
            <p>
              {refundOutcome.succeeded
                ? `Your previous ${PLAN_LABEL[refundOutcome.previousPlan]} plan payment (${formatPrice(
                    refundOutcome.previousPlan
                  )}) has been refunded.`
                : `We couldn't auto-refund your previous ${PLAN_LABEL[refundOutcome.previousPlan]} plan payment (${formatPrice(
                    refundOutcome.previousPlan
                  )}). Please contact support with your account email and we'll sort it out.`}
            </p>
            <button
              type="button"
              onClick={() => setRefundOutcome(undefined)}
              className="shrink-0 cursor-pointer text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex flex-col gap-2 pb-3">
          <h1 className="text-[32px] font-extrabold tracking-[-0.8px] text-text">Invite your team</h1>
          <p className="text-[15px] text-text-muted">
            Add HR administrators now, or <span className="font-semibold text-success">invite them later</span>.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {invites.map((invite, index) => (
            <div key={index} className="flex flex-col gap-1">
              <input
                type="email"
                placeholder="colleague@company.com"
                value={invite.email}
                onChange={(e) => updateInvite(index, { email: e.target.value })}
                className="w-full rounded-[10px] border-2 border-border bg-white px-4 py-3 text-[15px] outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/25"
              />
              {rowErrors[index] && <p className="text-[12.5px] text-red-500">{rowErrors[index]}</p>}
            </div>
          ))}
          {!hrAdminCapReached && (
            <button
              type="button"
              onClick={() => setInvites((prev) => [...prev, { email: '', role: 'hr_admin' }])}
              className="w-full cursor-pointer rounded-[10px] border border-dashed border-border py-3 text-[15px] font-semibold text-success"
            >
              + Add another
            </button>
          )}
        </div>
        <p className="text-xs text-text-muted-2">
          Your {PLAN_LABEL[draft?.plan ?? 'starter']} plan includes{' '}
          {maxHrAdmins >= 999 ? 'unlimited HR admin seats' : `${maxHrAdmins} HR admin seat${maxHrAdmins === 1 ? '' : 's'}`}
          . Employees are invited later from the Employees screen, not here.
        </p>

        <div className="flex items-center justify-between pt-3">
          <Button type="button" variant="secondary" onClick={() => navigate('/onboarding/plan')}>
            Back
          </Button>
          <Button type="button" loading={finishMutation.isPending} onClick={handleFinishClick}>
            Go to dashboard
          </Button>
        </div>
      </div>
    </OnboardingLayout>
  );
}
