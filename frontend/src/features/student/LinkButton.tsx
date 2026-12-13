import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { buttonClass } from '../../components/ui/buttonClass';

// Button görünümlü router linki (a içinde button iç içe olmasın diye).
export function LinkButton({ to, variant = 'primary', icon, children, className }: {
  to: string;
  variant?: 'primary' | 'accent' | 'outline';
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={buttonClass(variant, 'md', className)}
    >
      {icon}
      {children}
    </Link>
  );
}
