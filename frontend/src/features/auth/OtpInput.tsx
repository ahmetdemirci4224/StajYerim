import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { cn } from '../../lib/cn';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  disabled?: boolean;
  invalid?: boolean;
  /** Her değiştiğinde ilk kutu odaklanır. */
  focusKey?: number;
}

// value hep soldan bitişik rakamlardır; boşluklu ara durum olmaz.
export function OtpInput({ value, onChange, onComplete, length = 6, disabled, invalid, focusKey = 0 }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, [focusKey]);

  const focus = (i: number) => refs.current[Math.max(0, Math.min(i, length - 1))]?.focus();

  const commit = (next: string) => {
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  const insert = (i: number, raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) return;
    const at = Math.min(i, value.length);
    const next = (value.slice(0, at) + digits + value.slice(at + digits.length)).slice(0, length);
    commit(next);
    focus(at + digits.length);
  };

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (value[i]) onChange(value.slice(0, i) + value.slice(i + 1));
      else if (i > 0) {
        onChange(value.slice(0, i - 1) + value.slice(i));
        focus(i - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(Math.min(i + 1, value.length));
    } else if (e.key === 'Home') {
      e.preventDefault();
      focus(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focus(value.length);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!digits) return;
    commit(digits);
    focus(digits.length);
  };

  return (
    <div role="group" aria-label="Doğrulama kodu" className="flex justify-between gap-2 sm:gap-3">
      {Array.from({ length }, (_, i) => {
        const digit = value[i] ?? '';
        return (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={digit}
            onChange={(e) => {
              const v = e.target.value;
              // Tek tuş: kutudaki eski haneyi at; uzun değer (SMS/otomatik doldurma): tamamını yerleştir.
              insert(i, v.length > 2 ? v : v.replace(digit, '') || v);
            }}
            onKeyDown={(e) => onKeyDown(i, e)}
            onPaste={onPaste}
            // Boş kutulara atlanmasın: ilk boş kutuya yönlendir.
            onFocus={(e) => (i > value.length ? focus(value.length) : e.target.select())}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            pattern="[0-9]*"
            maxLength={length}
            disabled={disabled}
            aria-label={`Kod hanesi ${i + 1}`}
            aria-invalid={invalid || undefined}
            className={cn(
              'h-14 w-full min-w-0 rounded-xl border bg-card text-center text-2xl font-semibold tabular-nums text-foreground caret-primary outline-none',
              'transition-[border-color,box-shadow,background-color,transform] duration-200',
              'focus:-translate-y-0.5 focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:opacity-60',
              invalid ? 'border-destructive' : digit ? 'border-primary/60 bg-primary-soft/40' : 'border-input',
            )}
          />
        );
      })}
    </div>
  );
}
