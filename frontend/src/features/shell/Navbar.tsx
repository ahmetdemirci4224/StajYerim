import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { toast } from 'sonner';
import { homePathFor, useAuth } from '../../lib/session';
import { useTheme } from '../../lib/theme';
import { cn } from '../../lib/cn';
import { Avatar } from '../../components/ui/Display';
import { Logo } from './Logo';
import { NotificationBell } from './NotificationBell';
import { UserMenu } from './UserMenu';
import { buttonClass } from '../../components/ui/buttonClass';

function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Açık temaya geç' : 'Koyu temaya geç'}
      className={cn('grid size-11 place-items-center overflow-hidden rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground', className)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="grid place-items-center"
        >
          {dark ? <Moon className="size-5" aria-hidden /> : <Sun className="size-5" aria-hidden />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function Navbar() {
  const { session, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 8));

  // Rota değişince mobil menüyü kapat (render sırasında state ayarı; effect gerektirmez).
  const routeKey = location.pathname + location.search;
  const [lastRoute, setLastRoute] = useState(routeKey);
  if (lastRoute !== routeKey) {
    setLastRoute(routeKey);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const links = [
    { to: '/ilanlar', label: 'İlanlar' },
    ...(session ? [{ to: homePathFor(session.role), label: 'Panelim' }] : []),
  ];

  const onLogout = () => {
    logout();
    navigate('/');
    toast.success('Çıkış yapıldı. Görüşmek üzere!');
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b border-glass-border bg-glass backdrop-blur-xl transition-shadow duration-300',
        scrolled && 'shadow-soft',
      )}
    >
      <div className={cn('mx-auto flex max-w-7xl items-center gap-4 px-4 transition-[height] duration-300 sm:px-6', scrolled ? 'h-14' : 'h-16')}>
        <Logo className="shrink-0" />

        <nav aria-label="Ana menü" className="ml-4 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className="relative rounded-lg px-3.5 py-2.5 text-sm font-semibold">
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-lg bg-primary-soft"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className={cn('relative transition-colors', isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground')}>
                    {l.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle className="hidden md:grid" />
          {session ? (
            <>
              <NotificationBell />
              <div className="hidden md:block">
                <UserMenu />
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <NavLink to="/giris" className={buttonClass('ghost')}>Giriş Yap</NavLink>
              <NavLink to="/kayit" className={buttonClass('primary')}>Kayıt Ol</NavLink>
            </div>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="grid size-11 place-items-center rounded-xl text-foreground hover:bg-muted md:hidden"
          >
            {menuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-border md:hidden"
          >
            <div className="space-y-1 px-4 pb-5 pt-3">
              {session && (
                <div className="mb-2 flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                  <Avatar name={session.fullName} size="md" />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{session.fullName}</p>
                    <p className="truncate text-sm text-muted-foreground">{session.email}</p>
                  </div>
                </div>
              )}
              <nav aria-label="Mobil menü" className="space-y-1">
                {links.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    className={({ isActive }) =>
                      cn('flex min-h-11 items-center rounded-xl px-3 font-semibold', isActive ? 'bg-primary-soft text-primary' : 'text-foreground hover:bg-muted')
                    }
                  >
                    {l.label}
                  </NavLink>
                ))}
                {session?.role === 'Student' && (
                  <NavLink
                    to={`/profil/${session.userId}`}
                    className={({ isActive }) =>
                      cn('flex min-h-11 items-center rounded-xl px-3 font-semibold', isActive ? 'bg-primary-soft text-primary' : 'text-foreground hover:bg-muted')
                    }
                  >
                    Profilimi Gör
                  </NavLink>
                )}
              </nav>
              <div className="flex items-center justify-between rounded-xl px-3 py-1">
                <span className="font-semibold">Tema</span>
                <ThemeToggle />
              </div>
              <div className="border-t border-border pt-3">
                {session ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 font-semibold text-destructive hover:bg-destructive-soft"
                  >
                    <LogOut className="size-4" aria-hidden />
                    Çıkış Yap
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <NavLink to="/giris" className={buttonClass('outline')}>Giriş Yap</NavLink>
                    <NavLink to="/kayit" className={buttonClass('primary')}>Kayıt Ol</NavLink>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
