import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Archive, Briefcase, CalendarDays, ExternalLink, MapPin, Pencil, Plus, Users } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Avatar, Badge, Card, EmptyState, ErrorState, Skeleton, StatusPill } from '../../components/ui/Display';
import { useConfirm } from '../../components/ui/confirm';
import { fadeUp, stagger } from '../../components/motion/variants';
import { postingsApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import { formatDate, workModelLabel } from '../../lib/format';
import { cn } from '../../lib/cn';
import type { MyPosting } from '../../lib/types';
import { ensureOk } from './ensureOk';

type Filter = 'all' | 'Open' | 'Closed';
const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Tümü' },
  { value: 'Open', label: 'Yayında' },
  { value: 'Closed', label: 'Kapalı' },
];

export function PostingsList({ data, error, loading, onRetry, onCreate, onEdit, onApplicants, onChanged }: {
  data: MyPosting[] | undefined;
  error: string | null;
  loading: boolean;
  onRetry: () => void;
  onCreate: () => void;
  onEdit: (p: MyPosting) => void;
  onApplicants: (p: MyPosting) => void;
  onChanged: () => void;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [closing, setClosing] = useState<number | null>(null);
  const confirm = useConfirm();

  if (loading && !data) {
    return <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}</div>;
  }
  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  const all = data ?? [];
  if (!all.length) {
    return (
      <Card>
        <EmptyState
          icon={<Briefcase />}
          title="Henüz ilanınız yok"
          description="İlk staj ilanınızı oluşturun; uyumlu öğrenciler başvurmaya başlasın."
          action={<Button variant="accent" onClick={onCreate} leftIcon={<Plus className="size-4" aria-hidden />}>İlk ilanını oluştur</Button>}
        />
      </Card>
    );
  }

  const shown = filter === 'all' ? all : all.filter((p) => p.status === filter);
  const close = async (p: MyPosting) => {
    const ok = await confirm({
      title: 'İlan yayından kaldırılsın mı?',
      description: `"${p.title}" ilanı kapatılacak ve yeni başvuru alamayacak. Bu işlem geri alınamaz.`,
      confirmText: 'Yayından Kaldır',
      danger: true,
    });
    if (!ok) return;
    setClosing(p.id);
    try {
      ensureOk(await postingsApi.close(p.id));
      toast.success('İlan yayından kaldırıldı.');
      onChanged();
    } catch (e) {
      toast.error(getErrorMessage(e, e instanceof Error ? e.message : undefined));
    } finally {
      setClosing(null);
    }
  };

  return (
    <div className="space-y-5">
      <div role="group" aria-label="İlan durumu filtresi" className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const n = f.value === 'all' ? all.length : all.filter((p) => p.status === f.value).length;
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f.value)}
              className={cn(
                'inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors',
                active ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {f.label} <span className="tabular-nums opacity-80">{n}</span>
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <Card><EmptyState icon={<Briefcase />} title="Bu filtrede ilan yok" /></Card>
      ) : (
        <motion.ul key={filter} variants={stagger} initial="hidden" animate="show" className="grid gap-4 md:grid-cols-2">
          {shown.map((p) => (
            <motion.li key={p.id} variants={fadeUp} className="group flex flex-col rounded-2xl border border-border bg-card p-5 shadow-soft transition-shadow hover:shadow-lift">
              <div className="flex items-start justify-between gap-3">
                <h3 className="line-clamp-2 text-lg font-bold">{p.title}</h3>
                <StatusPill status={p.status} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                {p.location && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" aria-hidden />{p.location}</span>}
                {p.workModel && <Badge tone="primary">{workModelLabel[p.workModel]}</Badge>}
                <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden />{formatDate(p.createdAt)}</span>
              </div>

              <div className="mt-4 mb-5 flex items-center gap-3">
                {p.applicants.length > 0 ? (
                  <div className="flex -space-x-2" aria-hidden>
                    {p.applicants.slice(0, 4).map((a) => <Avatar key={a.applicationId} name={a.studentName} size="sm" className="ring-2 ring-card" />)}
                  </div>
                ) : (
                  <span className="grid size-8 place-items-center rounded-2xl bg-muted text-muted-foreground" aria-hidden><Users className="size-4" /></span>
                )}
                <span className="text-sm text-muted-foreground">
                  {p.applicantCount > 0 ? `${p.applicantCount} başvuru` : 'Henüz başvuru yok'}
                </span>
              </div>

              <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-4">
                <Button onClick={() => onApplicants(p)} leftIcon={<Users className="size-4" aria-hidden />}>
                  Başvuranlar ({p.applicantCount})
                </Button>
                <Button variant="outline" onClick={() => onEdit(p)} leftIcon={<Pencil className="size-4" aria-hidden />} aria-label={`${p.title} ilanını düzenle`}>
                  Düzenle
                </Button>
                <Link
                  to={`/ilanlar/${p.id}`}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <ExternalLink className="size-4" aria-hidden /> İlanı Gör
                </Link>
                {p.status === 'Open' && (
                  <Button
                    variant="danger"
                    loading={closing === p.id}
                    onClick={() => void close(p)}
                    leftIcon={<Archive className="size-4" aria-hidden />}
                  >
                    Yayından Kaldır
                  </Button>
                )}
              </div>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}
