import { useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Building2, CalendarCheck, CheckCircle2, Compass, FileText, Hourglass, Mail, MapPin, Pencil, Star, UserRound } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Avatar, Badge, Card, EmptyState, ErrorState, PageHeader, ProgressRing, Skeleton } from '../../components/ui/Display';
import { Tabs } from '../../components/ui/Overlay';
import { CountUp } from '../../components/motion';
import { fadeUp, stagger } from '../../components/motion/variants';
import { applicationsApi, invitationsApi, postingsApi, studentApi } from '../../lib/endpoints';
import { useAuth } from '../../lib/session';
import { useQuery } from '../../lib/useQuery';
import { workModelLabel } from '../../lib/format';
import type { RecommendedPosting, StudentProfile, StudentSkill } from '../../lib/types';
import { ApplicationsList } from './ApplicationsList';
import { InvitationsList } from './InvitationsList';
import { LinkButton } from './LinkButton';
import { OnboardingHero } from './OnboardingHero';
import { ProfileCompletion } from './ProfileCompletion';
import { PreferenceChips, ProfileLinks } from './ProfileFacts';
import { ProfileFormDrawer } from './ProfileForm';
import { SkillsPanel } from './SkillsPanel';
import { isNoProfileError, type CompletionKey } from './profileUtils';

const TAB_KEYS = ['genel', 'basvurular', 'davetler', 'profil'] as const;
type TabKey = (typeof TAB_KEYS)[number];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
}

export default function StudentDashboardPage() {
  const { session } = useAuth();
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: TabKey = TAB_KEYS.includes(raw as TabKey) ? (raw as TabKey) : 'genel';
  const setTab = (t: TabKey) => setParams({ tab: t }, { replace: true });
  const [formOpen, setFormOpen] = useState(false);

  const profileQ = useQuery(studentApi.profile, []);
  const profile = profileQ.data ?? null;
  const hasProfile = !!profile;
  const appsQ = useQuery(applicationsApi.mine, [], { enabled: hasProfile });
  const recQ = useQuery(postingsApi.recommended, [], { enabled: hasProfile });
  const invQ = useQuery(invitationsApi.forStudent, []);

  const apps = appsQ.data ?? [];
  const pendingInvites = (invQ.data ?? []).filter((i) => i.status === 'Pending').length;

  const onSaved = (saved: StudentProfile) => {
    profileQ.setData((prev) => ({ ...saved, skills: saved.skills ?? prev?.skills ?? [] }));
    setFormOpen(false);
    if (hasProfile) void recQ.reload(); // ilk oluşturmada enabled değişimi zaten yükler
  };
  const onSkillsChange = (skills: StudentSkill[]) => {
    profileQ.setData((p) => p && { ...p, skills });
    void recQ.reload();
  };
  const onComplete = (key: CompletionKey) => (key === 'skills' ? setTab('profil') : setFormOpen(true));

  const firstName = session?.fullName.split(' ')[0] ?? '';
  const today = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });

  const invitationsProps = { items: invQ.data, loading: invQ.loading, error: invQ.error, onRetry: invQ.reload, setItems: invQ.setData };

  let body: ReactNode;
  if (hasProfile) {
    const tabs = [
      { value: 'genel' as const, label: 'Genel Bakış' },
      { value: 'basvurular' as const, label: 'Başvurularım', count: appsQ.data?.length },
      { value: 'davetler' as const, label: 'Davetler', count: invQ.data ? pendingInvites : undefined },
      { value: 'profil' as const, label: 'Profilim' },
    ];
    body = (
      <>
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard icon={<FileText />} label="Toplam başvuru" value={apps.length} loading={appsQ.loading && !appsQ.data} tone="bg-primary-soft text-primary" />
          <StatCard icon={<Hourglass />} label="İncelenen / Bekleyen" value={apps.filter((a) => a.status === 'Pending' || a.status === 'InReview').length} loading={appsQ.loading && !appsQ.data} tone="bg-warning-soft text-warning" />
          <StatCard icon={<CheckCircle2 />} label="Kabul edilen" value={apps.filter((a) => a.status === 'Accepted').length} loading={appsQ.loading && !appsQ.data} tone="bg-success-soft text-success" />
          <StatCard icon={<Mail />} label="Bekleyen davet" value={pendingInvites} loading={invQ.loading && !invQ.data} tone="bg-accent-soft text-accent" />
        </motion.div>

        <div className="mt-10 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <Tabs tabs={tabs} value={tab} onChange={setTab} layoutId="student-tabs" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }} className="mt-6" role="tabpanel">
            {tab === 'genel' && (
              <div className="grid gap-8 lg:grid-cols-3">
                <div className="space-y-10 lg:col-span-2">
                  <Section title="Sana önerilen ilanlar" action={<Link to="/ilanlar" className="text-sm font-semibold text-primary hover:underline">Tüm ilanlar</Link>}>
                    <Recommended items={recQ.data} loading={recQ.loading} error={recQ.error} onRetry={recQ.reload} />
                  </Section>
                  <Section title="Son başvurular" action={<SeeAll onClick={() => setTab('basvurular')} />}>
                    <ApplicationsList items={appsQ.data} loading={appsQ.loading} error={appsQ.error} onRetry={appsQ.reload} limit={3} showFilters={false} />
                  </Section>
                </div>
                <div className="space-y-10">
                  <ProfileCompletion profile={profile} onComplete={onComplete} />
                  <Section title="Bekleyen davetler" action={<SeeAll onClick={() => setTab('davetler')} />}>
                    <InvitationsList {...invitationsProps} limit={2} pendingOnly gridClassName="grid gap-4" />
                  </Section>
                </div>
              </div>
            )}
            {tab === 'basvurular' && <ApplicationsList items={appsQ.data} loading={appsQ.loading} error={appsQ.error} onRetry={appsQ.reload} />}
            {tab === 'davetler' && <InvitationsList {...invitationsProps} />}
            {tab === 'profil' && (
              <div className="grid gap-8 lg:grid-cols-3">
                <div className="space-y-8 lg:col-span-2">
                  <ProfileSummary profile={profile} onEdit={() => setFormOpen(true)} />
                  <SkillsPanel skills={profile.skills} onChange={onSkillsChange} />
                </div>
                <div><ProfileCompletion profile={profile} onComplete={onComplete} /></div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </>
    );
  } else if (profileQ.loading) {
    body = (
      <div className="space-y-6" aria-busy="true" aria-label="Yükleniyor">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
        <Skeleton className="h-11 w-96 max-w-full rounded-xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  } else if (isNoProfileError(profileQ.error)) {
    body = (
      <div className="space-y-10">
        <OnboardingHero onStart={() => setFormOpen(true)} />
        <Section title="Davetlerin">
          <InvitationsList {...invitationsProps} />
        </Section>
      </div>
    );
  } else {
    body = <ErrorState message={profileQ.error ?? 'Profil yüklenemedi.'} onRetry={profileQ.reload} />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow={<span className="capitalize">{today}</span>}
        title={`${greeting()}${firstName ? `, ${firstName}` : ''}`}
        description="Başvurularını takip et, davetlere yanıt ver ve profilini güçlendir."
        actions={
          <>
            <LinkButton to="/ilanlar" icon={<Compass className="size-4" aria-hidden />}>İlanları Keşfet</LinkButton>
            {session && <LinkButton to={`/profil/${session.userId}`} variant="outline" icon={<UserRound className="size-4" aria-hidden />}>Profilimi Gör</LinkButton>}
          </>
        }
      />
      {body}
      <ProfileFormDrawer open={formOpen} onClose={() => setFormOpen(false)} profile={profile} onSaved={onSaved} />
    </div>
  );
}

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function SeeAll({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary hover:underline">
      Tümünü gör <ArrowRight className="size-4" aria-hidden />
    </button>
  );
}

function StatCard({ icon, label, value, loading, tone }: { icon: ReactNode; label: string; value: number; loading: boolean; tone: string }) {
  return (
    <motion.div variants={fadeUp}>
      <Card glass className="p-4 sm:p-5">
        <div className={`mb-3 grid size-10 place-items-center rounded-xl [&>svg]:size-5 ${tone}`} aria-hidden>{icon}</div>
        {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-2xl font-extrabold sm:text-3xl"><CountUp value={value} /></p>}
        <p className="mt-1 text-sm text-muted-foreground">{label}</p>
      </Card>
    </motion.div>
  );
}

function Recommended({ items, loading, error, onRetry }: { items: RecommendedPosting[] | undefined; loading: boolean; error: string | null; onRetry: () => void }) {
  if (loading && !items) return <div className="grid gap-4 md:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}</div>;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  const top = [...(items ?? [])].sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
  if (top.length === 0) {
    return (
      <Card>
        <EmptyState className="py-10" icon={<Compass />} title="Şimdilik öneri yok" description="Yetenek ekleyerek ve tercihlerini güncelleyerek daha fazla eşleşme yakala." />
      </Card>
    );
  }
  return (
    <motion.ul variants={stagger} initial="hidden" animate="show" className="grid gap-4 md:grid-cols-3">
      {top.map((p) => (
        <motion.li key={p.id} variants={fadeUp}>
          <Link to={`/ilanlar/${p.id}`} className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <Card className="flex h-full flex-col gap-3 p-5 transition-[box-shadow,transform] duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lift">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="line-clamp-2 font-semibold group-hover:text-primary">{p.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Building2 className="size-4 shrink-0" aria-hidden /><span className="truncate">{p.company}</span></p>
                </div>
                <ProgressRing value={p.matchScore} size={52} stroke={5} className="shrink-0" />
              </div>
              <div className="mt-auto flex flex-wrap gap-1.5">
                {p.location && <Badge><MapPin className="size-3" aria-hidden />{p.location}</Badge>}
                {p.workModel && <Badge tone="accent">{workModelLabel[p.workModel]}</Badge>}
                {p.skills.slice(0, 2).map((s) => <Badge key={s} tone="primary">{s}</Badge>)}
              </div>
            </Card>
          </Link>
        </motion.li>
      ))}
    </motion.ul>
  );
}

function ProfileSummary({ profile, onEdit }: { profile: StudentProfile; onEdit: () => void }) {
  return (
    <Card className="overflow-hidden">
      <div className="h-20 bg-linear-to-r from-primary/80 via-primary/50 to-accent/60" aria-hidden />
      <div className="px-6 pb-6">
        <div className="-mt-8 flex flex-wrap items-end justify-between gap-3">
          <Avatar name={profile.fullName} size="lg" className="ring-4 ring-card" />
          <Button variant="outline" size="sm" className="h-11" leftIcon={<Pencil className="size-4" />} onClick={onEdit}>Düzenle</Button>
        </div>
        <h2 className="mt-3 text-xl font-bold">{profile.fullName}</h2>
        <p className="text-muted-foreground">{profile.department} · {profile.university}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{profile.email}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {profile.gpa != null && <Badge tone="success"><Star className="size-3.5" aria-hidden />GPA {profile.gpa.toFixed(2)}</Badge>}
          {profile.graduationYear != null && <Badge><CalendarCheck className="size-3.5" aria-hidden />{profile.graduationYear} mezunu</Badge>}
        </div>
        <dl className="mt-6 space-y-5">
          <div>
            <dt className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Hakkımda</dt>
            <dd className="whitespace-pre-line text-sm leading-relaxed">{profile.bio || <span className="text-muted-foreground">Henüz bir şey yazmadın.</span>}</dd>
          </div>
          <div>
            <dt className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Staj tercihleri</dt>
            <dd><PreferenceChips profile={profile} /></dd>
          </div>
          {(profile.githubUrl || profile.linkedinUrl) && (
            <div>
              <dt className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Bağlantılar</dt>
              <dd><ProfileLinks profile={profile} /></dd>
            </div>
          )}
        </dl>
      </div>
    </Card>
  );
}
