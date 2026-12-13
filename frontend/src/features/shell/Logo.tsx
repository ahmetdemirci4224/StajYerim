import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';

// İki düğümü birbirine bağlayan "S" eğrisi: öğrenci (mavi) ↔ şirket (turuncu).
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-primary-soft" />
      <path
        d="M22 9.5c-1.6-1.3-3.7-2-6-2-3.3 0-5.5 1.8-5.5 4.3 0 5.7 11 3.4 11 8.9 0 2.6-2.4 4.3-5.8 4.3-2.4 0-4.6-.8-6.2-2.2"
        fill="none"
        strokeWidth="2.6"
        strokeLinecap="round"
        className="stroke-primary"
      />
      <circle cx="22.4" cy="9.6" r="3" className="fill-accent" />
      <circle cx="9.6" cy="22.4" r="3" className="fill-primary" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label="StajYerim ana sayfa"
      className={cn('inline-flex min-h-11 items-center gap-2.5 rounded-lg font-extrabold tracking-tight', className)}
    >
      <LogoMark />
      <span className="text-lg">
        Staj<span className="text-primary">Yerim</span>
      </span>
    </Link>
  );
}
