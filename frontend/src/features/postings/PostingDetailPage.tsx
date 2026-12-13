import { useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Building2, CalendarClock, Check, CircleCheckBig, Lock, LogIn, MapPin, SearchX, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Avatar, Badge, Card, EmptyState, ErrorState, ProgressRing, Skeleton, StatusPill } from '../../components/ui/Display';
import { postingsApi, studentApi } from '../../lib/endpoints';
import { useQuery } from '../../lib/useQuery';
import { useAuth } from '../../lib/session';
import { formatDate, workModelLabel } from '../../lib/format';
import type { PostingDetail } from '../../lib/types';
import { lowerTr } from './filters';
import { ApplyModal } from './ApplyModal';

const container = 'mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8';

function daysLeft(iso: string) {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
}

// 404 ya da isSuccess=false → "bulunamadı" (null); ağ/sunucu hataları ErrorState'e gider.
async function fetchPosting(id: string): Promise<PostingDetail | null> {
  if (!/^\d+$/.test(id)) return null;
  try {
    return await postingsApi.byId(id);
  } catch (e) {
    if ((isAxiosError(e) && e.response?.status === 404) || (e instanceof Error && 'result' in e)) return null;
    throw e;
  }
}

export default function PostingDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const isStudent = session?.role === 'Student';
  const { data: posting, error, loading, reload, setData } = useQuery(() => fetchPosting(id), [id]);
  const profile = useQuery(studentApi.profile, [], { enabled: isStudent });
  const rec = useQuery(postingsApi.recommended, [], { enabled: isStudent });
  const [applyOpen, setApplyOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const canGoBack = ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0;
  const back = (
    <Link
      to="/ilanlar"
      onClick={(e) => { if (canGoBack) { e.preventDefault(); navigate(-1); } }}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden /> İlanlara dön
    </Link>
  );

  const matchScore = rec.data?.find((p) => p.id === posting?.id)?.matchScore;
  const comparison = useMemo(() => {
    if (!posting || !profile.data) return null;
    const mine = new Set(profile.data.skills.map((s) => lowerTr(s.skillName)));
    return {
      have: posting.skills.filter((s) => mine.has(lowerTr(s))),
      missing: posting.skills.filter((s) => !mine.has(lowerTr(s))),
    };
  }, [posting, profile.data]);

  if (loading) return <DetailSkeleton back={back} />;
  if (error) return <div className={container}>{back}<div className="mt-6"><ErrorState message={error} onRetry={reload} /></div></div>;
  if (!posting) {
    return (
      <div className={container}>
        {back}
        <EmptyState
          icon={<SearchX />}
          title="İlan bulunamadı"
          description="Bu ilan kaldırılmış ya da bağlantı hatalı olabilir."
          action={<Button onClick={() => navigate('/ilanlar')}>Tüm ilanlara göz at</Button>}
        />
      </div>
    );
  }

  const closed = posting.status !== 'Open';
  const days = posting.expiresAt ? daysLeft(posting.expiresAt) : null;
  const goLogin = () => navigate('/giris', { state: { from: `/ilanlar/${posting.id}` } });
  const onApplied = () => {
    setApplyOpen(false);
    setData({ ...posting, hasApplied: true });
    setCelebrate(true);
    toast.success('Başvurun iletildi. Başarılar!');
  };

  // Tek kaynaktan hem yan panelde hem mobil alt çubukta kullanılan ana eylem.
  const action = !session ? (
    <Button className="w-full" size="lg" onClick={goLogin} leftIcon={<LogIn className="size-4" aria-hidden />}>Başvurmak için giriş yap</Button>
  ) : !isStudent ? null : posting.hasApplied ? null : closed ? (
    <Button className="w-full" size="lg" disabled leftIcon={<Lock className="size-4" aria-hidden />}>Başvurular kapandı</Button>
  ) : (
    <Button className="w-full" size="lg" variant="accent" onClick={() => setApplyOpen(true)} rightIcon={<ArrowRight className="size-4" aria-hidden />}>Hemen Başvur</Button>
  );

  return (
    <div className={`${container} pb-32 lg:pb-10`}>
      {back}

      <Card glass className="relative mt-4 overflow-hidden p-6 sm:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
          <motion.span layoutId={`posting-${posting.id}-avatar`} className="inline-flex">
            <Avatar name={posting.company} size="lg" />
          </motion.span>
          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
              <Building2 className="size-4" aria-hidden /> {posting.company}
            </p>
            <motion.h1 layoutId={`posting-${posting.id}-title`} className="mt-1 text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
              {posting.title}
            </motion.h1>
            <div className="mt-4 flex flex-wrap items-center gap-2.5 text-sm text-muted-foreground">
              {posting.location && <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden />{posting.location}</span>}
              {posting.workModel && <Badge tone="primary">{workModelLabel[posting.workModel]}</Badge>}
              {closed && <StatusPill status={posting.status} />}
              {posting.expiresAt && (
                <span className="inline-flex items-center gap-1">
                  <CalendarClock className="size-4" aria-hidden />
                  Son başvuru: {formatDate(posting.expiresAt)}
                  {days !== null && (
                    <Badge tone={days < 0 ? 'neutral' : days <= 7 ? 'warning' : 'success'} className="ml-1">
                      {days < 0 ? 'Süresi doldu' : days === 0 ? 'Bugün son gün' : `${days} gün kaldı`}
                    </Badge>
                  )}
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-8">
          <section aria-labelledby="desc-head">
            <h2 id="desc-head" className="text-lg font-bold">İlan Açıklaması</h2>
            <p className="mt-3 max-w-prose whitespace-pre-wrap leading-relaxed text-muted-foreground">{posting.description}</p>
          </section>
          {posting.skills.length > 0 && (
            <section aria-labelledby="skills-head">
              <h2 id="skills-head" className="text-lg font-bold">Aranan Yetenekler</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {posting.skills.map((s) => (
                  <li key={s} className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium">{s}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside aria-label="Başvuru" className="lg:sticky lg:top-24 lg:self-start">
          <Card glass className="space-y-6 p-6">
            {session && !isStudent ? (
              <div className="flex gap-3 text-sm text-muted-foreground">
                <Building2 className="size-5 shrink-0 text-primary" aria-hidden />
                <p>Şirket hesapları ilanlara başvuru yapamaz. Uygun adayları şirket panelinden keşfedip davet gönderebilirsin.</p>
              </div>
            ) : posting.hasApplied ? (
              <AppliedState celebrate={celebrate} />
            ) : (
              <div className="space-y-3">
                <h2 className="font-bold">{closed ? 'Bu ilan başvuruya kapalı' : 'Bu staj sana uygun mu?'}</h2>
                <p className="text-sm text-muted-foreground">
                  {closed ? 'Benzer ilanlar için tüm ilanlara göz atabilirsin.' : session ? 'Birkaç saniyede başvur; istersen kısa bir ön yazı ekle.' : 'Başvurmak ve uyum skorunu görmek için giriş yap.'}
                </p>
                <div className="hidden lg:block">{action}</div>
              </div>
            )}

            {isStudent && matchScore !== undefined && (
              <div className="flex items-center gap-4 border-t border-border pt-6">
                <ProgressRing value={matchScore} size={72} />
                <div>
                  <p className="inline-flex items-center gap-1.5 font-semibold"><Sparkles className="size-4 text-primary" aria-hidden />Uyum skorun</p>
                  <p className="text-sm text-muted-foreground">Profilindeki yeteneklere göre hesaplandı.</p>
                </div>
              </div>
            )}

            {isStudent && comparison && posting.skills.length > 0 && (
              <div className="space-y-4 border-t border-border pt-6">
                {comparison.have.length > 0 && (
                  <SkillGroup title="Sende var" items={comparison.have} have />
                )}
                {comparison.missing.length > 0 && (
                  <SkillGroup title="Geliştirebilirsin" items={comparison.missing} />
                )}
              </div>
            )}
          </Card>
        </aside>
      </div>

      {action && createPortal(
        <div data-bottom-bar className="fixed inset-x-0 bottom-0 z-40 border-t border-glass-border bg-glass px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-xl items-center gap-3">
            {matchScore !== undefined && <ProgressRing value={matchScore} size={44} stroke={4} />}
            {action}
          </div>
        </div>,
        document.body,
      )}

      {isStudent && (
        <ApplyModal
          open={applyOpen}
          onClose={() => setApplyOpen(false)}
          postingId={posting.id}
          title={posting.title}
          company={posting.company}
          onApplied={onApplied}
        />
      )}
    </div>
  );
}

function SkillGroup({ title, items, have }: { title: string; items: string[]; have?: boolean }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{title} <span className="text-muted-foreground tabular-nums">({items.length})</span></h3>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((s) => (
          <li
            key={s}
            className={have
              ? 'inline-flex items-center gap-1 rounded-md bg-success-soft px-2 py-1 text-xs font-semibold text-success'
              : 'rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground'}
          >
            {have && <Check className="size-3.5" aria-hidden />}
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

const burstColors = ['bg-primary', 'bg-accent', 'bg-success', 'bg-warning'];

function AppliedState({ celebrate }: { celebrate: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-col items-center text-center" role="status">
      <div className="relative grid size-16 place-items-center">
        {celebrate && !reduce && Array.from({ length: 16 }, (_, i) => {
          const angle = (i / 16) * Math.PI * 2;
          const dist = i % 2 ? 56 : 80;
          return (
            <motion.span
              key={i}
              aria-hidden
              className={`absolute size-2 rounded-full ${burstColors[i % burstColors.length]}`}
              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, scale: 0.4, opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            />
          );
        })}
        <motion.span
          className="grid size-16 place-items-center rounded-full bg-success-soft text-success"
          initial={celebrate && !reduce ? { scale: 0, rotate: -90 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 12, stiffness: 260 }}
        >
          <CircleCheckBig className="size-8" aria-hidden />
        </motion.span>
      </div>
      <h2 className="mt-4 font-bold">Başvurunuz iletildi</h2>
      <p className="mt-1 text-sm text-muted-foreground">Şirket başvurunu değerlendirdiğinde bildirim alacaksın.</p>
      <Link
        to="/ogrenci?tab=basvurular"
        className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4"
      >
        Başvurularımı gör <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}

function DetailSkeleton({ back }: { back: ReactNode }) {
  return (
    <div className={container} aria-busy="true">
      {back}
      <Card className="mt-4 flex gap-5 p-8">
        <Skeleton className="size-14 rounded-2xl" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
        </div>
      </Card>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-3">
          <Skeleton className="h-6 w-48" />
          {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-4 w-full" />)}
          <Skeleton className="h-4 w-2/3" />
        </div>
        <Card className="space-y-4 p-6">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </Card>
      </div>
    </div>
  );
}
