import type { ReactNode } from 'react';
import { Briefcase, Building2, Sparkles } from 'lucide-react';
import { Skeleton } from '../../components/ui/Display';
import { CountUp, Reveal } from '../../components/motion';
import type { Posting, Skill } from '../../lib/types';

interface Props {
  postings: { data?: Posting[]; loading: boolean; error: string | null };
  skills: { data?: Skill[]; loading: boolean; error: string | null };
}

function Stat({ icon, value, label }: { icon: ReactNode; value: number | null; label: string }) {
  return (
    <div className="flex items-center gap-4 px-6 py-5 sm:justify-center">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary [&>svg]:size-5" aria-hidden>
        {icon}
      </span>
      <div>
        {value === null ? <Skeleton className="h-8 w-16" /> : <CountUp value={value} className="block text-3xl font-extrabold tracking-tight" />}
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

// Yalnızca gerçek sayılar: API hatasında şerit hiç gösterilmez.
export function StatsStrip({ postings, skills }: Props) {
  if (postings.error || skills.error) return null;
  const open = postings.data?.filter((p) => p.status === 'Open');
  const companies = open ? new Set(open.map((p) => p.company.trim().toLocaleLowerCase('tr-TR'))).size : null;

  return (
    <section aria-label="Platform istatistikleri" className="mx-auto max-w-7xl px-4 sm:px-6">
      <Reveal>
        <div aria-busy={postings.loading || skills.loading} className="grid divide-y divide-border rounded-2xl border border-border bg-card/70 shadow-soft backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <Stat icon={<Briefcase />} value={postings.loading ? null : (open?.length ?? 0)} label="Aktif staj ilanı" />
          <Stat icon={<Building2 />} value={postings.loading ? null : (companies ?? 0)} label="Farklı şirket" />
          <Stat icon={<Sparkles />} value={skills.loading ? null : (skills.data?.length ?? 0)} label="Tanımlı yetenek" />
        </div>
      </Reveal>
    </section>
  );
}
