import { useRef } from 'react';

const LENGTH = 6;

export function CodeInput({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i] ?? '');

  function setDigit(index: number, digit: string) {
    const next = digits.slice();
    next[index] = digit;
    onChange(next.join(''));
    if (digit && index < LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH);
    if (pasted) {
      e.preventDefault();
      onChange(pasted.padEnd(LENGTH, '').slice(0, LENGTH).trimEnd());
      inputsRef.current[Math.min(pasted.length, LENGTH - 1)]?.focus();
    }
  }

  return (
    <div className="flex w-full gap-2">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          value={digit}
          onChange={(e) => setDigit(index, e.target.value.replace(/\D/g, '').slice(-1))}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          inputMode="numeric"
          maxLength={1}
          className="h-13 min-w-0 flex-1 rounded-[10px] border-2 border-border bg-white text-center text-lg font-bold text-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/25"
        />
      ))}
    </div>
  );
}
