import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Briefcase, MapPin } from 'lucide-react';
import { Avatar, Badge, EmptyState, ErrorState, Skeleton } from '../../components/ui/Display';
import { fadeUp, stagger } from '../../components/motion/variants';
import { workModelLabel } from '../../lib/format';
import type { Posting } from '../../lib/types';
import { SectionHeading } from './SectionHeading';

const allLink =
  'group inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-soft transition-colors hover:bg-muted';

function PostingCard({ p }: { p: Posting }) {
  return (
    <Link
      to={`/ilanlar/${p.id}`}
      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-soft transition-[box-shadow,transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift"
    >
      <div className="flex items-start gap-3">
        <Avatar name={p.company} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold transition-colors group-hover:text-primary">{p.title}</h3>
          <p className="truncate text-sm text-muted-foreground">{p.company}</p>
        </div>
        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        {p.location && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden /> {p.location}
          </span>
        )}
        {p.workModel && <Badge tone="primary">{workModelLabel[p.workModel]}</Badge>}
      </div>
      {p.skills.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {p.skills.slice(0, 3).map((s) => (
            <Badge key={s}>{s}</Badge>
          ))}
          {p.skills.length > 3 && <Badge>+{p.skills.length - 3}</Badge>}
        </div>
      )}
    </Link>
  );
}

export function LatestPostings({ data, loading, error, reload }: { data?: Posting[]; loading: boolean; error: string | null; reload: () => void }) {
  const open = (data ?? []).filter((p) => p.status === 'Open').slice(0, 6);

  return (
    <section aria-labelledby="latest-title" className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading id="latest-title" align="left" eyebrow="Son ilanlar" title="Şu an başvuruya açık stajlar" />
        {open.length > 0 && (
          <Link to="/ilanlar" className={`${allLink} hidden sm:inline-flex`}>
            Tüm ilanları gör <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        )}
      </div>

      <div className="mt-10" aria-busy={loading}>
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex gap-3">
                  <Skeleton className="size-11 rounded-2xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
                <Skeleton className="mt-5 h-5 w-2/5" />
                <div className="mt-4 flex gap-1.5">
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState message="İlanlar yüklenemedi." onRetry={reload} />
        ) : open.length === 0 ? (
          <EmptyState
            icon={<Briefcase />}
            title="Henüz açık ilan yok"
            description="Yeni staj ilanları yayınlandığında burada görünecek."
            className="rounded-2xl border border-dashed border-border"
          />
        ) : (
          <motion.ul
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {open.map((p) => (
              <motion.li key={p.id} variants={fadeUp}>
                <PostingCard p={p} />
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>

      {open.length > 0 && (
        <div className="mt-8 flex justify-center sm:hidden">
          <Link to="/ilanlar" className={allLink}>
            Tüm ilanları gör <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}
    </section>
  );
}
