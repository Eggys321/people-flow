import type { ReactNode } from 'react';
import logoMark from '@/assets/icons/logo-mark.svg';
import check from '@/assets/icons/check.svg';

const BULLETS = [
  'Manage employees, roles, and departments',
  'Publish jobs and track applicants end to end',
  'Leave, onboarding, and billing in one place',
];

const PANEL_GRADIENT = { backgroundImage: 'linear-gradient(165deg, #1f3826 0%, #13211a 100%)' };

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Full marketing panel: desktop only */}
      <div className="hidden flex-col justify-between px-12 py-11 lg:flex" style={PANEL_GRADIENT}>
        <div className="flex items-center gap-2.5">
          <img src={logoMark} alt="" className="h-7 w-5.5" />
          <span className="text-xl font-extrabold tracking-[-0.3px] text-white">
            People<span className="text-primary">Flow</span>
          </span>
        </div>
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-extrabold leading-[1.28] tracking-[-0.5px] text-white">
            Everything your team needs, from hire to handover.
          </h1>
          <ul className="flex flex-col gap-4 pt-2">
            {BULLETS.map((bullet) => (
              <li key={bullet} className="flex items-center gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-[rgba(165,223,76,0.16)]">
                  <img src={check} alt="" className="size-3.5" />
                </span>
                <span className="text-[14.5px] text-[#cfe0cf]">{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Mobile/tablet banner: logo only, replaces the full panel below lg */}
      <div
        className="flex shrink-0 items-center gap-2.5 px-6 py-7 sm:px-10 lg:hidden"
        style={PANEL_GRADIENT}
      >
        <img src={logoMark} alt="" className="h-7 w-5.5" />
        <span className="text-xl font-extrabold tracking-[-0.3px] text-white">
          People<span className="text-primary">Flow</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">{children}</div>
    </div>
  );
}
