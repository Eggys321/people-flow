import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

const STEPS = [
  { number: 1, label: 'Organisation' },
  { number: 2, label: 'Details' },
  { number: 3, label: 'Plan' },
  { number: 4, label: 'Team' },
] as const;

function StepBubble({ number, state }: { number: number; state: 'done' | 'current' | 'upcoming' }) {
  if (state === 'upcoming') {
    return (
      <div className="flex size-6 shrink-0 items-center justify-center rounded-full border border-text-muted-2">
        <span className="text-xs font-bold text-text-muted-2">{number}</span>
      </div>
    );
  }
  return (
    <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary">
      <span className="text-xs font-bold text-primary-text-on">{number}</span>
    </div>
  );
}

export function OnboardingLayout({
  currentStep,
  onSignOut,
  children,
}: {
  currentStep: 1 | 2 | 3 | 4;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const currentLabel = STEPS.find((s) => s.number === currentStep)?.label;

  return (
    <div className="min-h-svh bg-white">
      <div className="relative flex h-16 items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-20">
        <Link to="/" className="flex cursor-pointer items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-primary">
            <span className="text-lg font-extrabold text-primary-text-on">P</span>
          </div>
          <span className="hidden text-xl font-extrabold tracking-[-0.3px] text-text sm:inline">
            People<span className="text-success">Flow</span>
          </span>
        </Link>

        {/* Full stepper: desktop only — tablet widths are too tight once the
            logo text and "Sign out" are both competing for space with it. */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 lg:flex">
          {STEPS.map((step, i) => {
            const state: 'done' | 'current' | 'upcoming' =
              step.number < currentStep ? 'done' : step.number === currentStep ? 'current' : 'upcoming';
            return (
              <div key={step.number} className="flex items-center gap-2">
                {i > 0 && <span className={`h-0.5 w-4 ${step.number <= currentStep ? 'bg-primary' : 'bg-border'}`} />}
                <StepBubble number={step.number} state={state} />
                <span
                  className={`text-sm whitespace-nowrap ${
                    state === 'current' ? 'font-bold text-text' : 'font-medium text-text-muted'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        <button
          onClick={onSignOut}
          className="shrink-0 cursor-pointer text-sm font-semibold text-success lg:text-[15px]"
        >
          Sign out
        </button>
      </div>

      {/* Compact progress indicator: mobile + tablet, replaces the full stepper. */}
      <div className="flex flex-col gap-1.5 border-b border-border px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between text-[12.5px]">
          <span className="font-semibold text-text">
            Step {currentStep} of {STEPS.length}: {currentLabel}
          </span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-border-subtle">
          <div
            className="h-full rounded-full bg-primary transition-[width]"
            style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col items-center px-4 py-10 sm:py-20 md:py-34.5">
        <div className="w-full max-w-135">{children}</div>
      </div>
    </div>
  );
}
