import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';
import { Bell, Briefcase, CheckCheck, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { notificationsApi } from '../../lib/endpoints';
import type { Notification } from '../../lib/types';
import { useAuth } from '../../lib/session';
import { useQuery } from '../../lib/useQuery';
import { timeAgo } from '../../lib/format';
import { getErrorMessage } from '../../lib/errors';
import { cn } from '../../lib/cn';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Display';
import { usePopover } from './usePopover';

const POLL_MS = 60_000;

function targetFor(n: Notification, role: 'Student' | 'Company') {
  if (role === 'Student') {
    if (n.type === 'Application') return '/ogrenci?tab=basvurular';
    if (n.type === 'Invitation') return '/ogrenci?tab=davetler';
    return '/ogrenci';
  }
  if (n.type === 'Application') return '/sirket?tab=ilanlar';
  if (n.type === 'Invitation') return '/sirket?tab=davetler';
  return '/sirket';
}

const TypeIcon = ({ type }: { type: Notification['type'] }) =>
  type === 'Application' ? <Briefcase className="size-4" aria-hidden /> : type === 'Invitation' ? <Mail className="size-4" aria-hidden /> : <Bell className="size-4" aria-hidden />;

export function NotificationBell() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { open, setOpen, close, rootRef, triggerRef } = usePopover();
  const [count, setCount] = useState(0);
  const prevCount = useRef(0);
  const [bellScope, animateBell] = useAnimate<HTMLSpanElement>();
  const list = useQuery(() => notificationsApi.all(), [], { enabled: open });

  const applyCount = useCallback(
    (n: number) => {
      if (n > prevCount.current && !reduce && bellScope.current) {
        void animateBell(bellScope.current, { rotate: [0, -16, 13, -9, 5, 0] }, { duration: 0.6 });
      }
      prevCount.current = n;
      setCount(n);
    },
    [reduce, animateBell, bellScope],
  );

  const refreshCount = useCallback(() => {
    notificationsApi.unreadCount().then(applyCount, () => { /* sayaç sessizce eski değerde kalır */ });
  }, [applyCount]);

  useEffect(() => {
    if (!session) return;
    refreshCount();
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') refreshCount();
    }, POLL_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') refreshCount(); };
    window.addEventListener('focus', refreshCount);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', refreshCount);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [session, refreshCount]);

  if (!session) return null;
  const role = session.role;
  const items = list.data ?? [];
  const unread = items.filter((n) => !n.isRead);
  const badge = count > 9 ? '9+' : String(count);

  const markLocal = (ids: number[], isRead: boolean) =>
    list.setData((d) => d?.map((n) => (ids.includes(n.id) ? { ...n, isRead } : n)));

  const openItem = (n: Notification) => {
    if (!n.isRead) {
      markLocal([n.id], true);
      applyCount(Math.max(0, count - 1));
      notificationsApi.markRead(n.id).catch((e) => {
        markLocal([n.id], false);
        refreshCount();
        toast.error(getErrorMessage(e));
      });
    }
    close(false);
    navigate(targetFor(n, role));
  };

  const markAll = async () => {
    const ids = unread.map((n) => n.id);
    markLocal(ids, true);
    applyCount(0);
    const results = await Promise.allSettled(ids.map((id) => notificationsApi.markRead(id)));
    const failed = ids.filter((_, i) => results[i]!.status === 'rejected');
    if (failed.length) {
      markLocal(failed, false);
      toast.error('Bazı bildirimler okundu olarak işaretlenemedi.');
    }
    refreshCount();
  };

  return (
    <div ref={rootRef} className="sm:relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={count ? `Bildirimler, ${count} okunmamış` : 'Bildirimler'}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="notification-panel"
        className="relative grid size-11 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <span ref={bellScope} className="grid origin-top place-items-center">
          <Bell className="size-5" aria-hidden />
        </span>
        <AnimatePresence initial={false}>
          {count > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute right-1.5 top-1.5 grid h-5 min-w-5 place-items-center overflow-hidden rounded-full bg-accent px-1 text-[11px] font-bold text-on-accent ring-2 ring-background"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={badge}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  className="tabular-nums"
                >
                  {badge}
                </motion.span>
              </AnimatePresence>
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span className="sr-only" aria-live="polite">
        {count ? `${count} okunmamış bildirim` : ''}
      </span>

      <AnimatePresence>
        {open && (
          <motion.div
            id="notification-panel"
            role="dialog"
            aria-label="Bildirimler"
            initial={{ opacity: 0, scale: 0.92, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="absolute inset-x-3 top-full z-50 mt-2 origin-top-right overflow-hidden rounded-2xl border border-glass-border bg-glass shadow-lift backdrop-blur-xl sm:inset-x-auto sm:right-0 sm:w-96"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <h2 className="font-bold">Bildirimler</h2>
                {count > 0 && <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">{count}</span>}
              </div>
              {unread.length > 0 && (
                <button
                  type="button"
                  onClick={() => void markAll()}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-primary hover:bg-primary-soft"
                >
                  <CheckCheck className="size-4" aria-hidden />
                  Tümünü okundu işaretle
                </button>
              )}
            </div>

            <div className="max-h-[min(28rem,65dvh)] overflow-y-auto overscroll-contain">
              {list.loading && !list.data ? (
                <div className="space-y-1 p-2" aria-busy>
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex gap-3 p-3">
                      <Skeleton className="size-9 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-3.5 w-2/3" />
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-1/4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : list.error ? (
                <div className="p-3">
                  <ErrorState message={list.error} onRetry={() => void list.reload()} />
                </div>
              ) : items.length === 0 ? (
                <EmptyState icon={<Bell />} title="Henüz bildirim yok" description="Başvuru ve davet güncellemeleri burada görünecek." className="py-10" />
              ) : (
                <ul className="p-1.5">
                  {items.map((n) => (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => openItem(n)}
                        className={cn(
                          'flex w-full gap-3 rounded-xl p-3 text-left transition-colors hover:bg-muted',
                          !n.isRead && 'bg-primary-soft/50',
                        )}
                      >
                        <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', n.isRead ? 'bg-muted text-muted-foreground' : 'bg-primary-soft text-primary')}>
                          <TypeIcon type={n.type} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className={cn('text-sm', n.isRead ? 'font-medium' : 'font-bold')}>{n.title}</span>
                            {!n.isRead && (
                              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
                                <span className="sr-only">Okunmadı</span>
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{n.message}</span>
                          <span className="mt-1 block text-xs text-muted-foreground">{timeAgo(n.createdAt)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
