import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover shadow-soft hover:shadow-glow',
  accent: 'bg-accent text-on-accent hover:bg-accent-hover shadow-soft',
  secondary: 'bg-muted text-foreground hover:bg-border',
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-muted',
  outline: 'border border-border bg-card text-foreground hover:bg-muted',
  danger: 'bg-destructive-soft text-destructive hover:bg-destructive hover:text-white',
  success: 'bg-success-soft text-success hover:bg-success hover:text-white',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-13 px-7 text-base gap-2.5 rounded-xl',
  icon: 'h-11 w-11 rounded-xl',
};

// <Button> ve buton görünümlü <Link>'ler aynı sınıfları paylaşır.
export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(
    'inline-flex items-center justify-center font-semibold whitespace-nowrap select-none',
    'transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.97]',
    'disabled:opacity-55 disabled:active:scale-100 disabled:shadow-none',
    variants[variant],
    sizes[size],
    className,
  );
}
