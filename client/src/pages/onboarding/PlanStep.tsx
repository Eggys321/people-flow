import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PLAN_LIMITS, PLAN_PRICES_NGN, type Plan } from '@people-flow/shared';
import { Button, OnboardingLayout } from '@/components';
import { onboardingService } from '@/services/onboardingService';
import { paymentService } from '@/services/paymentService';
import { useAuthStore } from '@/store/authStore';

const PLANS: { id: Plan; name: string; blurb: string }[] = [
  { id: 'starter', name: 'Starter', blurb: 'Up to 10 employees · 1 HR admin · basic recruitment' },
  { id: 'growth', name: 'Growth', blurb: 'Up to 50 employees · 3 HR admins · careers page builder' },
  { id: 'business', name: 'Business', blurb: 'Up to 200 employees · unlimited admins · all features' },
];

const PLAN_RANK: Record<Plan, number> = { starter: 0, growth: 1, business: 2 };

// Shape handed to the Team step via navigate() state, so it can tell the user
// what happened to their previous plan's payment — see TeamStep.tsx.
export interface RefundOutcome {
  previousPlan: Plan;
  succeeded: boolean;
}

// Maps the company-size bucket chosen in the Details step to the cheapest
// plan that can actually cover that many employees. '201-500' and '500+'
// exceed every plan's capacity — Business (the highest tier) is the closest
// fit, so it maps there too rather than leaving the user with no option.
const COMPANY_SIZE_MIN_PLAN: Record<string, Plan> = {
  '1-10': 'starter',
  '11-50': 'growth',
  '51-200': 'business',
  '201-500': 'business',
  '500+': 'business',
};

function formatPrice(plan: Plan) {
  return `₦${PLAN_PRICES_NGN[plan] / 1000}k`;
}

export function PlanStep() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout } = useAuthStore();
  const [plan, setPlan] = useState<Plan>('starter');

  const reference = searchParams.get('reference');

  const { data: draft } = useQuery({
    queryKey: ['onboardingDraft', user?.id],
    queryFn: () => onboardingService.getDraft(user!.id),
    enabled: !!user,
  });

  const minRequiredPlan = draft?.companySize ? COMPANY_SIZE_MIN_PLAN[draft.companySize] : undefined;
  const companySizeExceedsAllPlans = draft?.companySize === '201-500' || draft?.companySize === '500+';

  useEffect(() => {
    if (!draft) return;
    // Prefer whatever plan was already chosen, unless it's too small for the
    // company size declared in the previous step — then default to the
    // cheapest plan that actually fits.
    if (draft.plan && (!minRequiredPlan || PLAN_RANK[draft.plan] >= PLAN_RANK[minRequiredPlan])) {
      setPlan(draft.plan);
    } else if (minRequiredPlan) {
      setPlan(minRequiredPlan);
    }
  }, [draft, minRequiredPlan]);

  // Coming back from Paystack's hosted checkout — verify server-side (never
  // trust the redirect alone) before saving the plan and moving on.
  const verifyQuery = useQuery({
    queryKey: ['verifyPayment', reference],
    queryFn: () => paymentService.verifyPaystack(reference!),
    // Also wait on `draft` — the refund-on-plan-switch logic below reads
    // `draft?.lastPaymentReference`, and the real Paystack verify call can
    // resolve faster than the mock draft fetch. Without this gate, verify
    // could finish (and fire the effect below) while `draft` was still
    // undefined, silently skipping the refund (indistinguishable from a
    // genuine first-ever payment — no error, nothing to see).
    enabled: !!reference && !!draft,
    retry: false,
  });

  const completeAfterPaymentMutation = useMutation({
    mutationFn: async ({ paidPlan, verifiedReference }: { paidPlan: Plan; verifiedReference: string }) => {
      // Refund the PREVIOUS plan's payment only after the NEW one is already
      // verified — never the reverse order. A refund failure (network blip,
      // Paystack rejects it) must never cost the user the plan they just paid
      // for; it's logged server-side and reconciled outside this flow instead.
      // The outcome (attempted/succeeded) rides along on navigate() below so
      // the Team step can show the user what actually happened, instead of
      // this being visible only in server logs / the Paystack dashboard.
      const previousReference = draft?.lastPaymentReference;
      const previousPlan = draft?.plan;
      let refundOutcome: RefundOutcome | undefined;
      if (previousReference && previousPlan && previousPlan !== paidPlan) {
        refundOutcome = { previousPlan, succeeded: false };
        try {
          await paymentService.refundPaystack(previousReference);
          refundOutcome.succeeded = true;
        } catch (err) {
          console.error('Failed to refund the previous plan payment:', err);
        }
      }
      const updatedDraft = await onboardingService.updateDraft(user!.id, {
        plan: paidPlan,
        step: 4,
        lastPaymentReference: verifiedReference,
      });
      return { updatedDraft, refundOutcome };
    },
    onSuccess: ({ updatedDraft, refundOutcome }) => {
      queryClient.setQueryData(['onboardingDraft', user!.id], updatedDraft);
      navigate('/onboarding/team', refundOutcome ? { state: { refundOutcome } } : undefined);
    },
  });

  useEffect(() => {
    if (verifyQuery.data?.verified && verifyQuery.data.plan && reference) {
      completeAfterPaymentMutation.mutate({ paidPlan: verifyQuery.data.plan, verifiedReference: reference });
    }
    // completeAfterPaymentMutation is intentionally left out of deps — its
    // identity changes every render, and we only want this to re-run when the
    // verification result itself changes.
  }, [verifyQuery.data]);

  // Stays true from the moment Paystack returns a checkout URL until the full
  // page redirect actually happens — without this, the button re-enables the
  // instant the mutation resolves (isPending flips back to false) even though
  // `window.location.href` hasn't navigated away yet, letting a second click
  // fire initializeMutation again and open a second Paystack transaction.
  const [redirecting, setRedirecting] = useState(false);

  const initializeMutation = useMutation({
    mutationFn: () => paymentService.initializePaystack(user!.email, plan),
    onSuccess: ({ authorizationUrl }) => {
      setRedirecting(true);
      window.location.href = authorizationUrl; // full redirect to Paystack's hosted checkout
    },
  });

  // Re-entering this step (e.g. via Back from Team) with the same plan that
  // was already paid for and verified — just advance, no new Paystack charge.
  // `draft.step` only ever moves forward (Back doesn't rewind it), so step >=
  // 4 here means this plan already cleared payment earlier in this session.
  const alreadyPaidPlan = draft?.plan;
  const alreadyPaid = !!alreadyPaidPlan && (draft?.step ?? 1) >= 4;
  const planUnchanged = alreadyPaid && plan === alreadyPaidPlan;

  const continueMutation = useMutation({
    mutationFn: () => onboardingService.updateDraft(user!.id, { step: 4 }),
    onSuccess: (updatedDraft) => {
      queryClient.setQueryData(['onboardingDraft', user!.id], updatedDraft);
      navigate('/onboarding/team');
    },
  });

  async function handleSignOut() {
    await logout();
    navigate('/login');
  }

  function handleRetry() {
    setSearchParams({}, { replace: true });
  }

  // Verifying a payment we just returned from — show this instead of the plan
  // list so the user can't accidentally pay twice while it resolves.
  if (reference) {
    // isPending (not isLoading) on purpose — isLoading is false while the
    // query is disabled (waiting on `draft`, see verifyQuery above), which
    // would otherwise let the plan list flash through for a moment before
    // verification actually starts.
    if (verifyQuery.isPending || completeAfterPaymentMutation.isPending) {
      return (
        <OnboardingLayout currentStep={3} onSignOut={handleSignOut}>
          <p className="text-center text-[15px] text-text-muted">Verifying your payment…</p>
        </OnboardingLayout>
      );
    }
    if (verifyQuery.isError || verifyQuery.data?.verified === false) {
      return (
        <OnboardingLayout currentStep={3} onSignOut={handleSignOut}>
          <div className="flex flex-col items-center gap-4 text-center">
            <p className="text-[15px] text-red-500">
              We couldn&apos;t verify your payment. If you were charged, it will be refunded automatically — please
              try again.
            </p>
            <Button type="button" onClick={handleRetry}>
              Try again
            </Button>
          </div>
        </OnboardingLayout>
      );
    }
  }

  return (
    <OnboardingLayout currentStep={3} onSignOut={handleSignOut}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 pb-3">
          <h1 className="text-[32px] font-extrabold tracking-[-0.8px] text-text">Choose your plan</h1>
          <p className="text-[15px] text-text-muted">Start on any plan — you can upgrade or downgrade anytime.</p>
          {companySizeExceedsAllPlans && (
            <p className="text-xs text-text-muted-2">
              Business covers up to 200 employees — the closest fit for the company size you gave. For larger teams,
              reach out to sales after onboarding.
            </p>
          )}
          {planUnchanged && (
            <p className="text-xs font-semibold text-success">
              You&apos;ve already paid for the {PLANS.find((p) => p.id === plan)?.name} plan — no need to pay again.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {PLANS.map((p) => {
            const selected = plan === p.id;
            const tooSmall = minRequiredPlan ? PLAN_RANK[p.id] < PLAN_RANK[minRequiredPlan] : false;
            return (
              <button
                type="button"
                key={p.id}
                disabled={tooSmall}
                onClick={() => setPlan(p.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left sm:items-center sm:gap-4 sm:p-5 ${
                  tooSmall
                    ? 'cursor-not-allowed border-border bg-surface-tint opacity-60'
                    : `cursor-pointer ${selected ? 'border-2 border-primary bg-[rgba(165,223,76,0.08)]' : 'border border-border bg-white'}`
                }`}
              >
                <span
                  className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 sm:mt-0 ${
                    selected && !tooSmall ? 'border-primary' : 'border-text-muted-2'
                  }`}
                >
                  {selected && !tooSmall && <span className="size-2.5 rounded-full bg-primary" />}
                </span>
                <span className="flex flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="text-base font-bold text-text">{p.name}</span>
                    <span className="whitespace-nowrap text-base font-extrabold text-text">
                      {formatPrice(p.id)}
                      <span className="text-xs font-normal text-text-muted">/mo</span>
                    </span>
                  </div>
                  <span className="text-[13px] text-text-muted">{p.blurb}</span>
                  {tooSmall && (
                    <span className="text-xs font-semibold text-red-500">
                      Only supports up to {PLAN_LIMITS[p.id].maxEmployees} employees — not enough for your company size
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {initializeMutation.isError && (
          <p className="text-[13px] text-red-500">{initializeMutation.error.message}</p>
        )}

        <div className="flex items-center justify-between pt-3">
          <Button type="button" variant="secondary" onClick={() => navigate('/onboarding/details')}>
            Back
          </Button>
          <Button
            type="button"
            loading={initializeMutation.isPending || redirecting || continueMutation.isPending}
            onClick={() => (planUnchanged ? continueMutation.mutate() : initializeMutation.mutate())}
          >
            {planUnchanged ? 'Continue' : 'Pay & continue'}
          </Button>
        </div>
      </div>
    </OnboardingLayout>
  );
}
