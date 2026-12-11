import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  fullWidth?: boolean;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  loading = false,
  disabled,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const base =
    'cursor-pointer rounded-[11px] px-6 py-3 text-[14.5px] font-bold transition-opacity disabled:cursor-not-allowed disabled:opacity-60';
  const variants = {
    primary: 'bg-primary text-primary-text-on hover:opacity-90',
    secondary: 'border border-border text-text-muted hover:bg-surface-tint',
    danger: 'bg-red-500 text-white hover:opacity-90',
  };
  return (
    <button
      className={`${base} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? 'Please wait…' : children}
    </button>
  );
}
