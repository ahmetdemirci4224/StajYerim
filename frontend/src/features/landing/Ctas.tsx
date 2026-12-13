import { Link } from 'react-router-dom';
import { ArrowRight, Building2, GraduationCap, LayoutDashboard, Search } from 'lucide-react';
import { homePathFor, useAuth } from '../../lib/session';
import { cn } from '../../lib/cn';

// Button <button> render ettiği için aynı görünümdeki <Link>'ler bu sınıfları kullanır.
const base =
  'inline-flex h-13 items-center justify-center gap-2.5 rounded-xl px-6 text-base font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.97] [&>svg]:size-5';
const styles = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover shadow-soft hover:shadow-glow',
  outline: 'border border-border bg-card text-foreground hover:bg-muted shadow-soft',
  // Marka gradyanı üzerinde (CTA bandı).
  white: 'bg-white text-blue-700 hover:bg-blue-50 shadow-lift',
  glass: 'border border-white/30 bg-white/10 text-white hover:bg-white/20 backdrop-blur',
};

export function Ctas({ onBrand = false, className }: { onBrand?: boolean; className?: string }) {
  const { session } = useAuth();
  const first = onBrand ? styles.white : styles.primary;
  const second = onBrand ? styles.glass : styles.outline;

  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:flex-wrap', className)}>
      {session ? (
        <>
          <Link to={homePathFor(session.role)} className={cn(base, first)}>
            <LayoutDashboard aria-hidden /> Panelime git
          </Link>
          <Link to="/ilanlar" className={cn(base, second)}>
            <Search aria-hidden /> İlanları keşfet
          </Link>
        </>
      ) : (
        <>
          <Link to="/kayit?rol=ogrenci" className={cn(base, first)}>
            <GraduationCap aria-hidden /> Öğrenciyim, staj arıyorum
          </Link>
          <Link to="/kayit?rol=sirket" className={cn(base, second)}>
            <Building2 aria-hidden /> Şirketim, stajyer arıyorum
          </Link>
        </>
      )}
    </div>
  );
}

export function BrowseLink({ className }: { className?: string }) {
  return (
    <Link
      to="/ilanlar"
      className={cn('group inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-muted-foreground transition-colors hover:text-primary', className)}
    >
      İlanlara göz at
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
