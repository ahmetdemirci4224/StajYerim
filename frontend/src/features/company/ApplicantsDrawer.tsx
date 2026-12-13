import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { Check, ChevronDown, Eye, Inbox, UserRound, X } from 'lucide-react';
import { Drawer } from '../../components/ui/Overlay';
import { Button } from '../../components/ui/Button';
import { Badge, EmptyState, ErrorState, ProgressRing, Skeleton, SkillLevel, StatusPill } from '../../components/ui/Display';
import { useConfirm } from '../../components/ui/confirm';
import { fadeUp, stagger } from '../../components/motion/variants';
import { applicationsApi, postingsApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import { applicationStatusLabel, formatDate } from '../../lib/format';
import { useQuery } from '../../lib/useQuery';
import type { ApplicationStatus, PostingApplicant } from '../../lib/types';

export function ApplicantsDrawer({ posting, onClose, onChanged }: {
  posting: { id: number; title: string } | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  return (
    <Drawer wide open={!!posting} onClose={onClose} title="Başvuranlar" description={posting?.title}>
      {posting && <ApplicantList key={posting.id} postingId={posting.id} onChanged={onChanged} />}
    </Drawer>
  );
}

function ApplicantList({ postingId, onChanged }: { postingId: number; onChanged: () => void }) {
  const { data, error, loading, reload, setData } = useQuery(() => postingsApi.applicants(postingId), [postingId]);
  const confirm = useConfirm();
  const [busy, setBusy] = useState<number | null>(null);

  const setStatus = async (a: PostingApplicant, status: ApplicationStatus) => {
    if (status === 'Rejected' && !(await confirm({
      title: 'Başvuru reddedilsin mi?',
      description: `${a.studentFullName} adlı öğrencinin başvurusu reddedilecek ve öğrenci bilgilendirilecek.`,
      confirmText: 'Reddet',
      danger: true,
    }))) return;
    const prev = a.applicationStatus;
    const patch = (s: ApplicationStatus) =>
      setData((list) => list?.map((x) => (x.applicationId === a.applicationId ? { ...x, applicationStatus: s } : x)));
    patch(status);
    setBusy(a.applicationId);
    try {
      await applicationsApi.setStatus(a.applicationId, status);
      toast.success(`${a.studentFullName}: ${applicationStatusLabel[status]}`);
      onChanged();
    } catch (e) {
      patch(prev);
      toast.error(getErrorMessage(e, 'Durum güncellenemedi.'));
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4" aria-busy>
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)}
      </div>
    );
  }
  if (error) return <ErrorState message={error} onRetry={() => void reload()} />;
  if (!data?.length) {
    return <EmptyState icon={<Inbox />} title="Henüz başvuru yok" description="Bu ilana başvuru geldiğinde burada uyum skoruna göre sıralanacak." />;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{data.length} başvuru · uyum skoruna göre sıralı</p>
      <motion.ul variants={stagger} initial="hidden" animate="show" className="space-y-4">
        {data.map((a) => <ApplicantCard key={a.applicationId} a={a} busy={busy === a.applicationId} onStatus={(s) => void setStatus(a, s)} />)}
      </motion.ul>
    </div>
  );
}

function ApplicantCard({ a, busy, onStatus }: { a: PostingApplicant; busy: boolean; onStatus: (s: ApplicationStatus) => void }) {
  const [openLetter, setOpenLetter] = useState(false);
  const s = a.applicationStatus;
  return (
    <motion.li variants={fadeUp} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <div className="flex gap-4">
        <ProgressRing value={a.matchScore} size={56} stroke={5} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-bold">{a.studentFullName}</p>
              <p className="truncate text-sm text-muted-foreground">{[a.department, a.university].filter(Boolean).join(' · ') || 'Eğitim bilgisi yok'}</p>
            </div>
            <StatusPill status={s} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {a.gpa != null && <Badge tone="primary">GNO {a.gpa.toFixed(2)}</Badge>}
            <span>{formatDate(a.appliedAt)} tarihinde başvurdu</span>
          </div>
        </div>
      </div>

      {a.skills.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Yetenekler">
          {a.skills.map((sk) => (
            <li key={sk.skillName} className="inline-flex items-center gap-2 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
              {sk.skillName} <SkillLevel level={sk.proficiencyLevel} />
            </li>
          ))}
        </ul>
      )}

      {a.coverLetter && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setOpenLetter((o) => !o)}
            aria-expanded={openLetter}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary"
          >
            Ön yazı
            <ChevronDown className={`size-4 transition-transform ${openLetter ? 'rotate-180' : ''}`} aria-hidden />
          </button>
          <AnimatePresence initial={false}>
            {openLetter && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <p className="whitespace-pre-line rounded-xl bg-muted/60 p-3 text-sm leading-relaxed">{a.coverLetter}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
        {s === 'Pending' && (
          <Button variant="outline" disabled={busy} onClick={() => onStatus('InReview')} leftIcon={<Eye className="size-4" aria-hidden />}>İncelemeye Al</Button>
        )}
        {s !== 'Accepted' && (
          <Button variant="success" disabled={busy} onClick={() => onStatus('Accepted')} leftIcon={<Check className="size-4" aria-hidden />}>Kabul Et</Button>
        )}
        {s !== 'Rejected' && (
          <Button variant="danger" disabled={busy} onClick={() => onStatus('Rejected')} leftIcon={<X className="size-4" aria-hidden />}>Reddet</Button>
        )}
        <Link
          to={`/profil/${a.studentId}`}
          className="ml-auto inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <UserRound className="size-4" aria-hidden /> Profili Gör
        </Link>
      </div>
    </motion.li>
  );
}
