import type { HTMLAttributes, ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';

export function Card({ className, glass, ...rest }: HTMLAttributes<HTMLDivElement> & { glass?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-2xl border shadow-soft',
        glass ? 'bg-glass border-glass-border backdrop-blur-xl' : 'bg-card text-card-foreground border-border',
        className,
      )}
      {...rest}
    />
  );
}

type Tone = 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'danger';
const tones: Record<Tone, string> = {
  neutral: 'bg-muted text-muted-foreground',
  primary: 'bg-primary-soft text-primary',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-destructive-soft text-destructive',
};

export function Badge({ tone = 'neutral', className, children, dot }: { tone?: Tone; className?: string; children: ReactNode; dot?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', tones[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

const statusTone: Record<string, Tone> = {
  Pending: 'warning', InReview: 'primary', Accepted: 'success', Rejected: 'danger', Declined: 'danger', Open: 'success', Closed: 'neutral',
};
const statusText: Record<string, string> = {
  Pending: 'Bekliyor', InReview: 'İnceleniyor', Accepted: 'Kabul Edildi', Rejected: 'Reddedildi', Declined: 'Reddedildi', Open: 'Yayında', Closed: 'Kapalı',
};

export function StatusPill({ status }: { status: string }) {
  return <Badge tone={statusTone[status] ?? 'neutral'} dot>{statusText[status] ?? status}</Badge>;
}

const avatarHues = ['bg-blue-500', 'bg-indigo-500', 'bg-violet-500', 'bg-emerald-500', 'bg-orange-500', 'bg-rose-500', 'bg-cyan-600', 'bg-amber-500'];

export function Avatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  const hue = avatarHues[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % avatarHues.length];
  const s = { sm: 'size-8 text-xs', md: 'size-11 text-sm', lg: 'size-14 text-lg', xl: 'size-24 text-3xl' }[size];
  return (
    <span aria-hidden className={cn('inline-flex shrink-0 items-center justify-center rounded-2xl font-bold text-white shadow-inner', hue, s, className)}>
      {initials(name) || '?'}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('rounded-lg bg-[linear-gradient(90deg,var(--muted)_25%,var(--border)_50%,var(--muted)_75%)] bg-[length:200%_100%] animate-shimmer', className)}
    />
  );
}

export function EmptyState({ icon, title, description, action, className }: { icon: ReactNode; title: string; description?: string; action?: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex flex-col items-center text-center px-6 py-14', className)}
    >
      <div className="mb-5 grid size-16 place-items-center rounded-2xl bg-primary-soft text-primary [&>svg]:size-7">{icon}</div>
      <h3 className="text-lg font-bold">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive-soft px-6 py-10 text-center">
      <p className="font-semibold text-destructive">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="text-sm font-semibold text-foreground underline underline-offset-4 hover:text-primary">
          Tekrar dene
        </button>
      )}
    </div>
  );
}

// Uyum skoru halkası: 0'dan değere dolar. Renk eşiği: ≥75 yeşil, ≥50 mavi, altı turuncu.
export function ProgressRing({ value, size = 64, stroke = 6, label = true, className }: { value: number; size?: number; stroke?: number; label?: boolean; className?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = v >= 75 ? 'var(--success)' : v >= 50 ? 'var(--primary)' : 'var(--accent)';
  return (
    <div className={cn('relative inline-grid place-items-center', className)} style={{ width: size, height: size }} role="img" aria-label={`%${v} uyum`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - v / 100) }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        />
      </svg>
      {label && (
        <span className="absolute font-bold tabular-nums" style={{ fontSize: size * 0.24 }}>
          %{v}
        </span>
      )}
    </div>
  );
}

const levelText = ['', 'Başlangıç', 'Temel', 'Orta', 'İleri', 'Uzman'];

export function SkillLevel({ level, className }: { level: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1', className)} title={levelText[level]} aria-label={`Seviye ${level}/5, ${levelText[level]}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={cn('h-1.5 w-3 rounded-full transition-colors', i <= level ? 'bg-primary' : 'bg-border')} />
      ))}
    </span>
  );
}

export function PageHeader({ title, description, actions, eyebrow }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-2 text-sm font-semibold text-primary">{eyebrow}</p>}
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
