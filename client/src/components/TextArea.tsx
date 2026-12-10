import type { TextareaHTMLAttributes } from 'react';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export function TextArea({ label, error, id, className = '', ...rest }: TextAreaProps) {
  return (
    <div className="flex w-full flex-col gap-1.75">
      <label htmlFor={id} className="text-[13px] font-medium text-text">
        {label}
      </label>
      <textarea
        id={id}
        className={`w-full resize-none rounded-[10px] border-2 border-border bg-white px-3.5 py-3 text-sm text-text outline-none transition-colors placeholder-text-muted-2 focus:border-primary focus:ring-2 focus:ring-primary/25 ${className}`}
        {...rest}
      />
      {error && <p className="text-[12.5px] text-red-500">{error}</p>}
    </div>
  );
}
