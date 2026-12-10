import type { SelectHTMLAttributes } from 'react';
import chevronDown from '@/assets/icons/chevron-down.svg';

interface Option {
  value: string;
  label: string;
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  placeholder: string;
  options: Option[];
  error?: string;
}

export function SelectInput({ label, placeholder, options, error, id, className = '', ...rest }: SelectInputProps) {
  return (
    <div className="flex w-full flex-col gap-1.75">
      <label htmlFor={id} className="text-[13px] font-medium text-text">
        {label}
      </label>
      <div className="relative w-full">
        <select
          id={id}
          defaultValue=""
          className={`w-full cursor-pointer appearance-none rounded-[10px] border-2 border-border bg-white px-3.5 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/25 ${className}`}
          {...rest}
        >
          <option value="" disabled className="text-text-muted-2">
            {placeholder}
          </option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <img
          src={chevronDown}
          alt=""
          className="pointer-events-none absolute right-3.5 top-1/2 h-2 w-3 -translate-y-1/2"
        />
      </div>
      {error && <p className="text-[12.5px] text-red-500">{error}</p>}
    </div>
  );
}
