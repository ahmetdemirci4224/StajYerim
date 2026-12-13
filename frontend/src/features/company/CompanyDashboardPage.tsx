import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Briefcase, Building2, Clock, Globe, Mail, MailCheck, Plus, Sparkles, Users } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Avatar, Badge, Card, Skeleton } from '../../components/ui/Display';
import { Tabs } from '../../components/ui/Overlay';
import { CountUp } from '../../components/motion';
import { fadeUp, stagger } from '../../components/motion/variants';
import { invitationsApi, postingsApi } from '../../lib/endpoints';
import { useAuth } from '../../lib/session';
import { useQuery } from '../../lib/useQuery';
import { PostingsList } from './PostingsList';
import { PostingFormDrawer } from './PostingFormDrawer';
import { ApplicantsDrawer } from './ApplicantsDrawer';
import { StudentSearch } from './StudentSearch';
import { InvitationsList } from './InvitationsList';

const TABS = ['ilanlar', 'adaylar', 'davetler', 'profil'] as const;
type Tab = (typeof TABS)[number];

export default function CompanyDashboardPage() {
  const { session } = useAuth();
  const name = session?.fullName ?? 'Şirketiniz';
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const tab: Tab = TABS.includes(rawTab as Tab) ? (rawTab as Tab) : 'ilanlar';
  // ?yeni=1 oluşturma çekmecesini açar (InviteModal'daki "İlan oluştur" bağlantısı da kullanır).
  const creating = params.get('yeni') === '1';

  const mine = useQuery(() => postingsApi.mine(), []);
  const invites = useQuery(() => invitationsApi.forCompany(), []);
  const [editId, setEditId] = useState<number | null>(null);
  const [applicantsFor, setApplicantsFor] = useState<{ id: number; title: string } | null>(null);

  const setParam = (key: string, value: string | null) =>
    setParams((p) => { const n = new URLSearchParams(p); if (value === null) n.delete(key); else n.set(key, value); return n; }, { replace: true });

  const postings = mine.data ?? [];
  const openPostings = postings.filter((p) => p.status === 'Open');
  const allApplicants = postings.flatMap((p) => p.applicants);
  const m = (v: number) => (mine.error ? null : v);
  const stats = [
    { label: 'Yayındaki ilan', loading: mine.loading && !mine.data, value: m(openPostings.length), icon: <Briefcase />, tone: 'bg-primary-soft text-primary' },
    { label: 'Toplam başvuru', loading: mine.loading && !mine.data, value: m(postings.reduce((n, p) => n + p.applicantCount, 0)), icon: <Users />, tone: 'bg-accent-soft text-accent' },
    { label: 'Değerlendirme bekleyen', loading: mine.loading && !mine.data, value: m(allApplicants.filter((a) => a.status === 'Pending' || a.status === 'InReview').length), icon: <Clock />, tone: 'bg-warning-soft text-warning' },
    { label: 'Kabul edilen davet', value: invites.error ? null : (invites.data ?? []).filter((i) => i.status === 'Accepted').length, icon: <MailCheck />, tone: 'bg-success-soft text-success', loading: invites.loading && !invites.data },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="relative mb-8 overflow-hidden rounded-3xl border border-glass-border bg-glass p-6 shadow-soft backdrop-blur-xl sm:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-primary/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 right-40 size-64 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={name} size="lg" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-primary">Şirket paneli</p>
              <h1 className="truncate text-2xl font-extrabold tracking-tight sm:text-3xl">{name}</h1>
              <p className="mt-1 text-sm text-muted-foreground">İlanlarınızı yönetin, uyumlu adayları keşfedin ve davet gönderin.</p>
            </div>
          </div>
          <Button variant="accent" size="lg" onClick={() => setParam('yeni', '1')} leftIcon={<Plus className="size-5" aria-hidden />}>
            Yeni İlan
          </Button>
        </div>
      </header>

      <motion.ul variants={stagger} initial="hidden" animate="show" className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Özet">
        {stats.map((s) => (
          <motion.li key={s.label} variants={fadeUp}>
            <Card className="flex h-full flex-col gap-3 p-5">
              <span className={`grid size-10 place-items-center rounded-xl [&>svg]:size-5 ${s.tone}`} aria-hidden>{s.icon}</span>
              {s.loading ? (
                <Skeleton className="h-9 w-16" />
              ) : (
                <p className="text-3xl font-extrabold tracking-tight">
                  {s.value === null ? '—' : <CountUp value={s.value} />}
                </p>
              )}
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </Card>
          </motion.li>
        ))}
      </motion.ul>

      <div className="mb-6 overflow-x-auto pb-1">
        <Tabs<Tab>
          layoutId="company-tabs"
          value={tab}
          onChange={(v) => setParam('tab', v)}
          tabs={[
            { value: 'ilanlar', label: 'İlanlar', count: mine.data ? postings.length : undefined },
            { value: 'adaylar', label: 'Adaylar' },
            { value: 'davetler', label: 'Davetler', count: invites.data?.length },
            { value: 'profil', label: 'Profil' },
          ]}
        />
      </div>

      <div role="tabpanel" aria-label={tab}>
        {tab === 'ilanlar' && (
          <PostingsList
            data={mine.data}
            error={mine.error}
            loading={mine.loading}
            onRetry={() => void mine.reload()}
            onCreate={() => setParam('yeni', '1')}
            onEdit={(p) => setEditId(p.id)}
            onApplicants={(p) => setApplicantsFor({ id: p.id, title: p.title })}
            onChanged={() => void mine.reload()}
          />
        )}
        {tab === 'adaylar' && <StudentSearch openPostings={openPostings} onInvited={() => void invites.reload()} />}
        {tab === 'davetler' && (
          <InvitationsList data={invites.data} error={invites.error} loading={invites.loading} onRetry={() => void invites.reload()} />
        )}
        {tab === 'profil' && <ProfilePanel name={name} email={session?.email ?? ''} />}
      </div>

      <PostingFormDrawer
        open={creating || editId !== null}
        postingId={creating ? null : editId}
        onClose={() => { setEditId(null); if (creating) setParam('yeni', null); }}
        onSaved={() => void mine.reload()}
      />
      <ApplicantsDrawer posting={applicantsFor} onClose={() => setApplicantsFor(null)} onChanged={() => void mine.reload()} />
    </div>
  );
}

function ProfilePanel({ name, email }: { name: string; email: string }) {
  const soon: { icon: ReactNode; label: string }[] = [
    { icon: <Building2 />, label: 'Sektör ve şirket büyüklüğü' },
    { icon: <Globe />, label: 'Web sitesi ve sosyal bağlantılar' },
    { icon: <Sparkles />, label: 'Logo ve kapak görseli' },
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <Avatar name={name} size="xl" />
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold">{name}</h2>
            <Badge tone="primary" className="mt-2">Şirket hesabı</Badge>
          </div>
        </div>
        <dl className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
          <div>
            <dt className="text-muted-foreground">Şirket adı</dt>
            <dd className="mt-0.5 font-medium">{name}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">E-posta</dt>
            <dd className="mt-0.5 flex items-center gap-2 font-medium break-all"><Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden />{email || '—'}</dd>
          </div>
        </dl>
      </Card>
      <Card glass className="relative overflow-hidden p-6">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/15 blur-3xl" />
        <Badge tone="accent">Yakında</Badge>
        <h2 className="mt-3 text-xl font-bold">Şirket profili (sektör, web sitesi, logo) yakında</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Öğrencilerin sizi daha iyi tanıması için şirket profilinizi zenginleştirebileceğiniz alanlar üzerinde çalışıyoruz.
        </p>
        <ul className="mt-5 space-y-3">
          {soon.map((s) => (
            <li key={s.label} className="flex items-center gap-3 text-sm font-medium">
              <span className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary [&>svg]:size-4.5" aria-hidden>{s.icon}</span>
              {s.label}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
