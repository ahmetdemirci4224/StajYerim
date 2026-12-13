import { useState, type Dispatch, type SetStateAction } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { toast } from 'sonner';
import { Briefcase, Check, Mail, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Avatar, Card, EmptyState, ErrorState, Skeleton, StatusPill } from '../../components/ui/Display';
import { fadeUp, stagger } from '../../components/motion/variants';
import { useConfirm } from '../../components/ui/confirm';
import { invitationsApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import { formatDate, timeAgo } from '../../lib/format';
import type { Invitation, InvitationStatus } from '../../lib/types';

export function InvitationsList({ items, loading, error, onRetry, setItems, limit, pendingOnly, gridClassName = 'grid gap-4 lg:grid-cols-2' }: {
  items: Invitation[] | undefined;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  setItems: Dispatch<SetStateAction<Invitation[] | undefined>>;
  limit?: number;
  pendingOnly?: boolean;
  gridClassName?: string;
}) {
  const confirm = useConfirm();
  const [busy, setBusy] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState<number | null>(null);

  if (loading && !items) {
    return <div className="space-y-3">{Array.from({ length: limit ?? 3 }, (_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div>;
  }
  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  const all = [...(items ?? [])].sort((a, b) => Number(b.status === 'Pending') - Number(a.status === 'Pending') || b.sentAt.localeCompare(a.sentAt));
  const shown = (pendingOnly ? all.filter((i) => i.status === 'Pending') : all).slice(0, limit);

  if (shown.length === 0) {
    return (
      <Card>
        <EmptyState
          className="py-10"
          icon={<Mail />}
          title={pendingOnly ? 'Bekleyen davetin yok' : 'Henüz davet almadın'}
          description="Profilini ve yeteneklerini güncel tutarsan şirketler seni bulup davet gönderebilir."
        />
      </Card>
    );
  }

  const setStatus = (id: number, status: InvitationStatus) =>
    setItems((list) => list?.map((i) => (i.invitationId === id ? { ...i, status } : i)));

  const respond = async (inv: Invitation, status: 'Accepted' | 'Declined') => {
    if (status === 'Declined' && !(await confirm({
      title: 'Daveti reddet',
      description: `${inv.companyName} şirketinin davetini reddetmek istediğine emin misin? Bu işlem geri alınamaz.`,
      confirmText: 'Reddet',
      danger: true,
    }))) return;
    setBusy(inv.invitationId);
    setStatus(inv.invitationId, status); // iyimser güncelleme
    if (status === 'Accepted') {
      setCelebrate(inv.invitationId);
      window.setTimeout(() => setCelebrate((c) => (c === inv.invitationId ? null : c)), 1200);
    }
    try {
      await invitationsApi.respond(inv.invitationId, status);
      if (status === 'Accepted') toast.success(`${inv.companyName} davetini kabul ettin`, { description: 'Şirket bilgilendirildi.' });
      else toast.success('Davet reddedildi');
    } catch (e) {
      setStatus(inv.invitationId, 'Pending');
      setCelebrate(null);
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <motion.ul variants={stagger} initial="hidden" animate="show" className={gridClassName}>
      {shown.map((inv) => (
        <motion.li key={inv.invitationId} variants={fadeUp} layout>
          <Card className="relative flex h-full flex-col gap-4 p-5">
            {celebrate === inv.invitationId && <Celebration />}
            <div className="flex items-start gap-3">
              <Avatar name={inv.companyName} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="truncate font-semibold">{inv.companyName}</h3>
                  <StatusPill status={inv.status} />
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Briefcase className="size-4 shrink-0" aria-hidden />
                  <span className="truncate">{inv.postingTitle ?? 'Genel davet'}</span>
                </p>
              </div>
            </div>
            <p className="flex-1 whitespace-pre-line rounded-xl bg-muted/60 p-3.5 text-sm leading-relaxed">{inv.message}</p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <time dateTime={inv.sentAt} title={formatDate(inv.sentAt)} className="text-xs text-muted-foreground">{timeAgo(inv.sentAt)}</time>
              {inv.status === 'Pending' && (
                <div className="flex gap-2">
                  <Button variant="danger" size="sm" className="h-11" leftIcon={<X className="size-4" />} disabled={busy === inv.invitationId} onClick={() => void respond(inv, 'Declined')}>
                    Reddet
                  </Button>
                  <Button variant="success" size="sm" className="h-11" leftIcon={<Check className="size-4" />} loading={busy === inv.invitationId} onClick={() => void respond(inv, 'Accepted')}>
                    Kabul Et
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </motion.li>
      ))}
    </motion.ul>
  );
}

// Kabulde kısa konfeti patlaması; azaltılmış harekette hiç çizilmez.
const burst = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  return { x: Math.cos(angle) * (60 + (i % 3) * 22), y: Math.sin(angle) * (50 + (i % 4) * 14), color: ['bg-success', 'bg-primary', 'bg-accent', 'bg-warning'][i % 4] };
});

function Celebration() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center overflow-visible" aria-hidden>
        {burst.map((p, i) => (
          <motion.span
            key={i}
            className={`absolute size-2 rounded-full ${p.color}`}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{ x: p.x, y: p.y, scale: [0, 1.4, 0.8], opacity: [1, 1, 0] }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        ))}
    </div>
  );
}
