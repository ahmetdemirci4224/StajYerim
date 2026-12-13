import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Briefcase, Search, SlidersHorizontal, Sparkles, UserRoundPen, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { EmptyState, ErrorState, PageHeader } from '../../components/ui/Display';
import { Drawer, Tabs } from '../../components/ui/Overlay';
import { fadeUp, stagger } from '../../components/motion/variants';
import { postingsApi } from '../../lib/endpoints';
import { useQuery } from '../../lib/useQuery';
import { useAuth } from '../../lib/session';
import { openChat } from '../../lib/chat';
import type { Posting } from '../../lib/types';
import { activeFilterCount, applyFilters, readFilters, topSkills, uniqueLocations, type Filters } from './filters';
import { ChipFilters, LocationSelect, SortSelect } from './PostingFilters';
import { PostingCard, PostingCardSkeleton } from './PostingCard';

export default function PostingsPage() {
  const { session } = useAuth();
  const isStudent = session?.role === 'Student';
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readFilters(params, isStudent), [params, isStudent]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const all = useQuery(postingsApi.all, []);
  const rec = useQuery(postingsApi.recommended, [], { enabled: isStudent });

  const onOzel = filters.tab === 'ozel';
  const source = onOzel ? rec : all;
  const scores = useMemo(() => new Map((rec.data ?? []).map((p) => [p.id, p.matchScore])), [rec.data]);
  const items: (Posting & { matchScore?: number })[] = useMemo(
    () => (onOzel ? (rec.data ?? []) : (all.data ?? []).map((p) => ({ ...p, matchScore: scores.get(p.id) }))),
    [onOzel, rec.data, all.data, scores],
  );
  const results = useMemo(() => applyFilters(items, filters), [items, filters]);
  const locations = useMemo(() => uniqueLocations(items), [items]);
  const skills = useMemo(() => topSkills(items), [items]);
  const activeCount = activeFilterCount(filters);
  const noProfile = onOzel && !!rec.error && rec.error.toLocaleLowerCase('tr-TR').includes('profil');

  // Metin yazarken geçmişi doldurmamak için q değişikliği replace; diğerleri geri tuşuyla geri alınabilir.
  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    const p = new URLSearchParams();
    if (next.tab === 'ozel') p.set('tab', 'ozel');
    if (next.q) p.set('q', next.q);
    if (next.loc) p.set('loc', next.loc);
    if (next.wm.length) p.set('wm', next.wm.join(','));
    if (next.skills.length) p.set('skills', next.skills.join(','));
    const defaultSort = next.tab === 'ozel' ? 'uyum' : 'az';
    if (next.sort !== defaultSort && !(next.tab === 'tum' && next.sort === 'uyum')) p.set('sort', next.sort);
    setParams(p, { replace: Object.keys(patch).length === 1 && 'q' in patch, preventScrollReset: true });
  }
  const clear = () => update({ q: '', loc: '', wm: [], skills: [] });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Kariyerine ilk adım"
        title="Staj İlanları"
        description={
          source.loading ? 'İlanlar yükleniyor…' : (
            <span aria-live="polite"><strong className="text-foreground tabular-nums">{results.length}</strong> ilan listeleniyor</span>
          )
        }
      />

      <AiSearch
        onSubmit={(text) => {
          if (!session) {
            toast.info('AI ile arama için giriş yapmalısın.');
            navigate('/giris', { state: { from: '/ilanlar' } });
            return false;
          }
          openChat(text);
          return true;
        }}
      />

      {isStudent && (
        <Tabs
          className="mt-8"
          layoutId="postings-tab"
          value={filters.tab}
          onChange={(tab) => update({ tab, sort: tab === 'ozel' ? 'uyum' : 'az' })}
          tabs={[
            { value: 'tum', label: 'Tüm İlanlar', count: all.data?.length },
            { value: 'ozel', label: <span className="inline-flex items-center gap-1.5"><Sparkles className="size-3.5" aria-hidden />Sana Özel</span>, count: rec.data?.length },
          ]}
        />
      )}

      {/* Yapışkan filtre çubuğu (navbar yüksekliği h-16 varsayıldı) */}
      <div className="sticky top-16 z-30 -mx-4 mt-6 px-4 py-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        <div className="rounded-2xl border border-glass-border bg-glass p-3 shadow-soft backdrop-blur-xl">
          <div className="flex gap-2">
            <Input
              wrapperClassName="flex-1"
              type="search"
              aria-label="İlanlarda ara"
              placeholder="Pozisyon, şirket veya yetenek ara…"
              leftIcon={<Search />}
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
            />
            <div className="hidden w-48 lg:block"><LocationSelect filters={filters} update={update} locations={locations} /></div>
            <div className="hidden w-48 lg:block"><SortSelect filters={filters} update={update} /></div>
            <Button
              variant="outline"
              className="relative lg:hidden"
              onClick={() => setDrawerOpen(true)}
              leftIcon={<SlidersHorizontal className="size-4" aria-hidden />}
              aria-label={activeCount ? `Filtreler, ${activeCount} etkin` : 'Filtreler'}
            >
              <span className="hidden sm:inline">Filtreler</span>
              {activeCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-primary text-[11px] font-bold text-on-primary" aria-hidden>
                  {activeCount}
                </span>
              )}
            </Button>
          </div>
          <div className="mt-3 hidden items-start justify-between gap-4 lg:flex">
            <ChipFilters filters={filters} update={update} skills={skills} layout="bar" />
            {activeCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clear} leftIcon={<X className="size-4" aria-hidden />}>Filtreleri temizle</Button>
            )}
          </div>
        </div>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Filtreler"
        description={`${results.length} ilan eşleşiyor`}
        footer={
          <>
            <Button variant="ghost" onClick={clear} disabled={!activeCount}>Temizle</Button>
            <Button onClick={() => setDrawerOpen(false)}>Sonuçları göster</Button>
          </>
        }
      >
        <div className="space-y-6">
          <LocationSelect filters={filters} update={update} locations={locations} labelled />
          <SortSelect filters={filters} update={update} labelled />
          <ChipFilters filters={filters} update={update} skills={skills} layout="stack" />
        </div>
      </Drawer>

      <section aria-label="İlan sonuçları" className="mt-6">
        {source.loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => <PostingCardSkeleton key={i} />)}
          </div>
        ) : noProfile ? (
          <EmptyState
            icon={<UserRoundPen />}
            title="Sana özel ilanlar için profilini oluştur"
            description="Yeteneklerini ve tercihlerini eklediğinde sana en uygun ilanları uyum skoruyla sıralarız."
            action={<Button onClick={() => navigate('/ogrenci?tab=profil')} rightIcon={<ArrowRight className="size-4" aria-hidden />}>Profilini tamamla</Button>}
          />
        ) : source.error ? (
          <ErrorState message={source.error} onRetry={source.reload} />
        ) : results.length === 0 ? (
          <EmptyState
            icon={<Briefcase />}
            title={items.length ? 'Filtrelere uyan ilan yok' : 'Henüz yayında ilan yok'}
            description={items.length ? 'Aramanı genişletmeyi ya da bazı filtreleri kaldırmayı dene.' : 'Yeni ilanlar eklendiğinde burada görünecek.'}
            action={activeCount > 0 ? <Button variant="outline" onClick={clear}>Filtreleri temizle</Button> : undefined}
          />
        ) : (
          <motion.ul key={filters.tab} className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-3" variants={stagger} initial="hidden" animate="show">
            <AnimatePresence mode="popLayout">
              {results.map((p) => (
                <motion.li
                  key={p.id}
                  layout
                  variants={fadeUp}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
                >
                  <PostingCard posting={p} matchScore={p.matchScore} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </section>
    </div>
  );
}

function AiSearch({ onSubmit }: { onSubmit: (text: string) => boolean }) {
  const [text, setText] = useState('');
  function submit(e: FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (t && onSubmit(t)) setText('');
  }
  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="AI ile ilan ara"
      className="group relative flex items-center gap-2 rounded-3xl border border-glass-border bg-glass p-2 shadow-lift backdrop-blur-xl transition-shadow focus-within:shadow-glow"
    >
      <span className="ml-2 grid size-10 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary" aria-hidden>
        <Sparkles className="size-5" />
      </span>
      <label htmlFor="ai-search" className="sr-only">AI asistanına ne aradığını yaz</label>
      <input
        id="ai-search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ankara'da uzaktan React stajı…"
        className="h-12 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground/80 focus-visible:outline-none sm:text-lg"
      />
      <Button type="submit" size="lg" className="shrink-0 px-4 sm:px-6" disabled={!text.trim()} rightIcon={<ArrowRight className="size-4" aria-hidden />}>
        <span className="hidden sm:inline">AI ile ara</span>
        <span className="sr-only sm:hidden">AI ile ara</span>
      </Button>
    </form>
  );
}

