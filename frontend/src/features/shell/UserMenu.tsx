import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, LayoutDashboard, LogOut, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { homePathFor, useAuth } from '../../lib/session';
import { cn } from '../../lib/cn';
import { Avatar } from '../../components/ui/Display';
import { usePopover } from './usePopover';

const itemClass =
  'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none';

const roleLabel = { Student: 'Öğrenci', Company: 'Şirket' } as const;

export function UserMenu() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const { open, setOpen, close, rootRef, triggerRef } = usePopover();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);

  if (!session) return null;

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) {
      if (e.key === 'Tab') close(false);
      return;
    }
    e.preventDefault();
    items[(next + items.length) % items.length]?.focus();
  };

  const onLogout = () => {
    close(false);
    logout();
    navigate('/');
    toast.success('Çıkış yapıldı. Görüşmek üzere!');
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="user-menu"
        aria-label={`Hesap menüsü: ${session.fullName}`}
        className="flex min-h-11 items-center gap-2 rounded-xl py-1 pl-1 pr-2 transition-colors hover:bg-muted"
      >
        <Avatar name={session.fullName} size="sm" />
        <span className="hidden max-w-36 truncate text-sm font-semibold lg:block">{session.fullName}</span>
        <ChevronDown className={cn('size-4 text-muted-foreground transition-transform duration-200', open && 'rotate-180')} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="user-menu"
            role="menu"
            aria-label="Hesap"
            onKeyDown={onMenuKey}
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 440, damping: 30 }}
            className="absolute right-0 top-full z-50 mt-2 w-64 origin-top-right rounded-2xl border border-glass-border bg-glass p-1.5 shadow-lift backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 px-3 py-2.5">
              <Avatar name={session.fullName} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{session.fullName}</p>
                <p className="truncate text-xs text-muted-foreground">{session.email}</p>
                <span className="mt-1 inline-block rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                  {roleLabel[session.role]}
                </span>
              </div>
            </div>
            <div className="my-1 h-px bg-border" role="separator" />
            <Link role="menuitem" tabIndex={-1} to={homePathFor(session.role)} onClick={() => close(false)} className={itemClass}>
              <LayoutDashboard className="size-4 text-muted-foreground" aria-hidden />
              Panelim
            </Link>
            {session.role === 'Student' && (
              <Link role="menuitem" tabIndex={-1} to={`/profil/${session.userId}`} onClick={() => close(false)} className={itemClass}>
                <UserRound className="size-4 text-muted-foreground" aria-hidden />
                Profilimi Gör
              </Link>
            )}
            <div className="my-1 h-px bg-border" role="separator" />
            <button type="button" role="menuitem" tabIndex={-1} onClick={onLogout} className={cn(itemClass, 'text-destructive hover:bg-destructive-soft focus-visible:bg-destructive-soft')}>
              <LogOut className="size-4" aria-hidden />
              Çıkış Yap
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
