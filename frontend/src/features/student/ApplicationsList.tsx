import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Building2, Check, Compass, FileText, X } from 'lucide-react';
import { LinkButton } from './LinkButton';
import { Card, EmptyState, ErrorState, Skeleton, StatusPill } from '../../components/ui/Display';
import { fadeUp, stagger, easeOutExpo } from '../../components/motion/variants';
import { applicationStatusLabel, timeAgo, formatDate } from '../../lib/format';
import { cn } from '../../lib/cn';
import type { ApplicationStatus, StudentApplication } from '../../lib/types';

const filters: { value: ApplicationStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Tümü' },
  { value: 'Pending', label: applicationStatusLabel.Pending },
  { value: 'InReview', label: applicationStatusLabel.InReview },
  { value: 'Accepted', label: applicationStatusLabel.Accepted },
  { value: 'Rejected', label: applicationStatusLabel.Rejected },
];

export function ApplicationsList({ items, loading, error, onRetry, limit, showFilters = true }: {
  items: StudentApplication[] | undefined;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  limit?: number;
  showFilters?: boolean;
}) {
  const [filter, setFilter] = useState<ApplicationStatus | 'all'>('all');

  if (loading && !items) {
    return (
      <div className="space-y-3">
        {Array.from({ length: limit ?? 4 }, (_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
    );
  }
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  const all = [...(items ?? [])].sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
  if (all.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<FileText />}
          title="Henüz başvurun yok"
          description="Sana uygun ilanları keşfet ve ilk başvurunu yap."
          action={<LinkButton to="/ilanlar" icon={<Compass className="size-4" aria-hidden />}>İlanları Keşfet</LinkButton>}
        />
      </Card>
    );
  }

  const shown = (filter === 'all' ? all : all.filter((a) => a.status === filter)).slice(0, limit);

  return (
    <div className="space-y-4">
      {showFilters && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Duruma göre filtrele">
          {filters.map((f) => {
            const count = f.value === 'all' ? all.length : all.filter((a) => a.status === f.value).length;
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f.value)}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors',
                  active ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-card text-muted-foreground hover:text-foreground',
                )}
              >
                {f.label}
                <span className="tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {shown.length === 0 ? (
        <Card><EmptyState className="py-10" icon={<FileText />} title="Bu durumda başvuru yok" description="Başka bir filtre dene." /></Card>
      ) : (
        <motion.ul key={filter} variants={stagger} initial="hidden" animate="show" className="space-y-3">
          {shown.map((a) => (
            <motion.li key={a.applicationId} variants={fadeUp}>
              <Card className="flex flex-col gap-4 p-5 transition-shadow hover:shadow-lift sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <Link to={`/ilanlar/${a.postingId}`} className="block truncate font-semibold hover:text-primary hover:underline underline-offset-4">
                    {a.postingTitle}
                  </Link>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><Building2 className="size-4" aria-hidden />{a.companyName}</span>
                    <time dateTime={a.appliedAt} title={formatDate(a.appliedAt)}>{timeAgo(a.appliedAt)}</time>
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-3 sm:items-end">
                  <StatusPill status={a.status} />
                  <StatusStepper status={a.status} />
                </div>
              </Card>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}

// Başvuruldu → İnceleniyor → Sonuç. Sonuç adımı kabul/red rengini alır.
function StatusStepper({ status }: { status: ApplicationStatus }) {
  const step = status === 'Pending' ? 0 : status === 'InReview' ? 1 : 2;
  const final = status === 'Accepted' ? 'success' : status === 'Rejected' ? 'destructive' : null;
  const labels = ['Başvuruldu', 'İnceleniyor', final === 'success' ? 'Kabul' : final === 'destructive' ? 'Red' : 'Sonuç'];
  return (
    <ol className="flex items-center" aria-label={`Süreç: ${labels[step]}`}>
      {labels.map((label, i) => {
        const done = i <= step;
        const tone = i === 2 && final ? (final === 'success' ? 'bg-success text-white' : 'bg-destructive text-white') : done ? 'bg-primary text-on-primary' : 'bg-muted text-muted-foreground';
        return (
          <li key={i} className="flex items-center">
            {i > 0 && (
              <span className="relative mx-1 h-0.5 w-8 overflow-hidden rounded-full bg-border sm:w-10" aria-hidden>
                <motion.span
                  className={cn('absolute inset-y-0 left-0', i === 2 && final ? (final === 'success' ? 'bg-success' : 'bg-destructive') : 'bg-primary')}
                  initial={{ width: 0 }}
                  animate={{ width: done ? '100%' : 0 }}
                  transition={{ duration: 0.6, ease: easeOutExpo, delay: 0.2 + i * 0.15 }}
                />
              </span>
            )}
            <motion.span
              title={label}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 + i * 0.15, type: 'spring', damping: 18, stiffness: 300 }}
              className={cn('grid size-6 place-items-center rounded-full text-[0.65rem] font-bold', tone)}
            >
              {i === 2 && final === 'destructive' ? <X className="size-3.5" aria-hidden /> : done ? <Check className="size-3.5" aria-hidden /> : i + 1}
              <span className="sr-only">{label}{done ? ' (tamamlandı)' : ''}</span>
            </motion.span>
          </li>
        );
      })}
    </ol>
  );
}
