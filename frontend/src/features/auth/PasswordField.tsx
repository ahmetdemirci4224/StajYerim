import { useId, useState, type ComponentProps } from 'react';
import { motion } from 'motion/react';
import { Check, Eye, EyeOff, Lock } from 'lucide-react';
import { Input } from '../../components/ui/Field';
import { cn } from '../../lib/cn';
import { passwordRules, passwordScore } from './passwordRules';

type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'leftIcon'>;

/** Göster/gizle düğmeli şifre alanı. register() çıktısı (ref dahil) doğrudan verilebilir. */
export function PasswordInput({ label, id: idProp, className, ...rest }: PasswordInputProps) {
  const auto = useId();
  const id = idProp ?? auto;
  const [visible, setVisible] = useState(false);
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <div className="relative">
        <Input id={id} type={visible ? 'text' : 'password'} leftIcon={<Lock />} className={cn('pr-12', className)} {...rest} />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? 'Şifreyi gizle' : 'Şifreyi göster'}
          aria-controls={id}
          className="absolute top-0 right-0 grid size-11 place-items-center rounded-xl text-muted-foreground transition-colors hover:text-foreground"
        >
          {visible ? <EyeOff className="size-4.5" aria-hidden /> : <Eye className="size-4.5" aria-hidden />}
        </button>
      </div>
    </div>
  );
}

const levels = [
  { label: 'Çok zayıf', bar: 'bg-border', text: 'text-muted-foreground' },
  { label: 'Zayıf', bar: 'bg-destructive', text: 'text-destructive' },
  { label: 'Orta', bar: 'bg-warning', text: 'text-warning' },
  { label: 'İyi', bar: 'bg-primary', text: 'text-primary' },
  { label: 'Güçlü', bar: 'bg-success', text: 'text-success' },
];

export function PasswordStrength({ value }: { value: string }) {
  const score = passwordScore(value);
  const level = levels[score];
  return (
    <div className="space-y-2.5" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-1.5 overflow-hidden rounded-full bg-muted">
              <motion.div
                className={cn('h-full rounded-full', level.bar)}
                initial={false}
                animate={{ scaleX: score >= i ? 1 : 0 }}
                style={{ originX: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              />
            </div>
          ))}
        </div>
        <span className={cn('min-w-16 text-right text-xs font-semibold', level.text)}>
          {value ? level.label : ''}
          <span className="sr-only">{value ? ` şifre gücü` : ''}</span>
        </span>
      </div>
      <ul className="grid gap-1 sm:grid-cols-3">
        {passwordRules.map((r) => {
          const ok = r.test(value);
          return (
            <li key={r.id} className={cn('flex items-center gap-1.5 text-xs transition-colors', ok ? 'text-success' : 'text-muted-foreground')}>
              <motion.span
                initial={false}
                animate={{ scale: ok ? 1 : 0.85 }}
                className={cn('grid size-4 place-items-center rounded-full border transition-colors', ok ? 'border-success bg-success text-card' : 'border-input')}
              >
                {ok && <Check className="size-3" strokeWidth={3} aria-hidden />}
              </motion.span>
              {r.label}
              <span className="sr-only">{ok ? ' (karşılandı)' : ' (karşılanmadı)'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
