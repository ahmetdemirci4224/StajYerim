import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Search, Send, UserRound, Users } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Field';
import { Avatar, Badge, Card, EmptyState, ErrorState, ProgressRing, Skeleton } from '../../components/ui/Display';
import { SkillCombobox } from '../../components/ui/SkillCombobox';
import { fadeUp, stagger } from '../../components/motion/variants';
import { invitationsApi, skillsApi } from '../../lib/endpoints';
import { useQuery } from '../../lib/useQuery';
import type { MyPosting, StudentSearchParams, StudentSearchResult } from '../../lib/types';
import { InviteModal } from './InviteModal';

export function StudentSearch({ openPostings, onInvited }: { openPostings: MyPosting[]; onInvited: () => void }) {
  const skills = useQuery(() => skillsApi.all(), []);
  const [department, setDepartment] = useState('');
  const [skillId, setSkillId] = useState<number | null>(null);
  const [minGpa, setMinGpa] = useState(0);
  const [postingId, setPostingId] = useState('');
  // İlk ziyarette filtresiz arama; "Ara" yeni bir nesne atayarak tekrar tetikler.
  const [params, setParams] = useState<StudentSearchParams>({});
  const results = useQuery(() => invitationsApi.searchStudents(params), [params]);
  const [invitee, setInvitee] = useState<StudentSearchResult | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setParams({
      department: department.trim() || undefined,
      skillId: skillId ?? undefined,
      minGpa: minGpa > 0 ? minGpa : undefined,
      postingId: postingId ? Number(postingId) : undefined,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <Card glass className="h-fit p-5 lg:sticky lg:top-24">
        <form onSubmit={submit} className="space-y-5" aria-label="Aday filtreleri">
          <Input label="Bölüm" placeholder="ör. Bilgisayar Mühendisliği" value={department} onChange={(e) => setDepartment(e.target.value)} />
          {skills.error ? (
            <p className="text-sm text-destructive">Yetenek listesi yüklenemedi.</p>
          ) : skills.loading ? (
            <Skeleton className="h-[4.5rem] w-full" />
          ) : (
            <SkillCombobox skills={skills.data ?? []} value={skillId} onChange={setSkillId} label="Yetenek" />
          )}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm font-medium">
              <label htmlFor="min-gpa">Min. GNO</label>
              <span className="tabular-nums text-primary">{minGpa > 0 ? minGpa.toFixed(1) : 'Tümü'}</span>
            </div>
            <input
              id="min-gpa"
              type="range"
              min={0}
              max={4}
              step={0.1}
              value={minGpa}
              onChange={(e) => setMinGpa(Number(e.target.value))}
              aria-valuetext={minGpa > 0 ? `${minGpa.toFixed(1)} ve üzeri` : 'Filtre yok'}
              className="h-11 w-full cursor-pointer accent-primary"
            />
          </div>
          <Select
            label="İlana göre sırala"
            value={postingId}
            onChange={(e) => setPostingId(e.target.value)}
            hint={openPostings.length ? 'Uyum skoru seçilen ilana göre hesaplanır.' : 'Uyum skoru için yayında bir ilanınız olmalı.'}
          >
            <option value="">Seçilmedi</option>
            {openPostings.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </Select>
          <Button type="submit" className="w-full" loading={results.loading} leftIcon={<Search className="size-4" aria-hidden />}>Ara</Button>
        </form>
      </Card>

      <section aria-label="Arama sonuçları" aria-busy={results.loading}>
        {results.loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-60 rounded-2xl" />)}
          </div>
        ) : results.error ? (
          <ErrorState message={results.error} onRetry={() => void results.reload()} />
        ) : !results.data?.length ? (
          <Card><EmptyState icon={<Users />} title="Aday bulunamadı" description="Filtreleri gevşeterek tekrar aramayı deneyin." /></Card>
        ) : (
          <>
            <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">{results.data.length} aday bulundu</p>
            <motion.ul variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.data.map((s) => (
                <StudentCard key={s.studentId} s={s} showScore={!!params.postingId} onInvite={() => setInvitee(s)} />
              ))}
            </motion.ul>
          </>
        )}
      </section>

      <InviteModal
        open={!!invitee}
        onClose={() => setInvitee(null)}
        student={invitee}
        defaultPostingId={params.postingId}
        onSent={onInvited}
      />
    </div>
  );
}

function StudentCard({ s, showScore, onInvite }: { s: StudentSearchResult; showScore: boolean; onInvite: () => void }) {
  return (
    <motion.li variants={fadeUp} className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-soft transition-shadow hover:shadow-lift">
      <div className="flex items-start gap-3">
        <Avatar name={s.fullName} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{s.fullName}</p>
          <p className="line-clamp-2 text-sm text-muted-foreground">{[s.department, s.university].filter(Boolean).join(' · ') || 'Eğitim bilgisi yok'}</p>
        </div>
        {showScore && <ProgressRing value={s.matchScore} size={48} stroke={4} />}
      </div>
      {s.gpa != null && <Badge tone="primary" className="mt-3 self-start">GNO {s.gpa.toFixed(2)}</Badge>}
      {s.bio && <p className="mt-3 line-clamp-2 text-sm">{s.bio}</p>}
      {s.skills.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Yetenekler">
          {s.skills.slice(0, 6).map((sk) => (
            <li key={sk.skillId} className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{sk.skillName}</li>
          ))}
          {s.skills.length > 6 && <li className="px-1 py-1 text-xs text-muted-foreground">+{s.skills.length - 6}</li>}
        </ul>
      )}
      <div className="mt-auto flex gap-2 pt-4">
        <Link
          to={`/profil/${s.studentId}`}
          className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card text-sm font-semibold hover:bg-muted"
        >
          <UserRound className="size-4" aria-hidden /> Profili Gör
        </Link>
        <Button className="flex-1" onClick={onInvite} leftIcon={<Send className="size-4" aria-hidden />} aria-label={`${s.fullName} adlı öğrenciyi davet et`}>
          Davet Et
        </Button>
      </div>
    </motion.li>
  );
}
