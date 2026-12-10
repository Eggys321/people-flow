import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { User } from '@people-flow/shared';
import { useClickOutside } from '@/hooks/useClickOutside';
import chevronDown from '@/assets/icons/chevron-down.svg';

const ROLE_FULL_LABEL: Record<'owner' | 'hr_admin', string> = { owner: 'Organisation Owner', hr_admin: 'HR Admin' };

function getInitials(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
}

export function UserMenu({
  user,
  onSignOut,
  compact = false,
}: {
  user: User;
  onSignOut: () => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const role = user.role as 'owner' | 'hr_admin';
  useClickOutside(containerRef, () => setOpen(false), open);

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex cursor-pointer items-center gap-2.5 rounded-full py-1 pl-1 pr-2 hover:bg-surface-tint"
      >
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-bg text-xs font-bold text-white">
          {getInitials(user.fullName)}
        </div>
        {!compact && (
          <span className="hidden flex-col items-start leading-tight sm:flex">
            <span className="text-sm font-semibold text-text">{user.fullName}</span>
            <span className="text-xs text-text-muted">{ROLE_FULL_LABEL[role]}</span>
          </span>
        )}
        <img src={chevronDown} alt="" className="h-2 w-3 shrink-0" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-border bg-white py-1.5 shadow-lg">
          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="block cursor-pointer px-4 py-2.5 text-sm font-medium text-text hover:bg-surface-tint"
          >
            View profile
          </Link>
          <Link
            to="/account-settings"
            onClick={() => setOpen(false)}
            className="block cursor-pointer px-4 py-2.5 text-sm font-medium text-text hover:bg-surface-tint"
          >
            Account settings
          </Link>
          <Link
            to="/switch-organisation"
            onClick={() => setOpen(false)}
            className="block cursor-pointer px-4 py-2.5 text-sm font-medium text-text hover:bg-surface-tint"
          >
            Switch organisation
          </Link>
          <div className="my-1.5 border-t border-border" />
          <button
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className="block w-full cursor-pointer px-4 py-2.5 text-left text-sm font-medium text-red-500 hover:bg-surface-tint"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
