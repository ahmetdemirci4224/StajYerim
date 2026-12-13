import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail } from 'lucide-react';
import { Tabs } from '../../components/ui/Overlay';
import { Avatar, Card, EmptyState, ErrorState, Skeleton, StatusPill } from '../../components/ui/Display';
import { fadeUp, stagger } from '../../components/motion/variants';
import { formatDate, timeAgo } from '../../lib/format';
import type { Invitation, InvitationStatus } from '../../lib/types';

type Filter = 'all' | InvitationStatus;

export function InvitationsList({ data, error, loading, onRetry }: {
  data: Invitation[] | undefined;
  error: string | null;
  loading: boolean;
  onRetry: () => void;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  if (loading) {
    return <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>;
  }
  if (error) return <ErrorState message={`Davetler yüklenemedi: ${error}`} onRetry={onRetry} />;

  const all = data ?? [];
  const count = (s: InvitationStatus) => all.filter((i) => i.status === s).length;
  const shown = filter === 'all' ? all : all.filter((i) => i.status === filter);

  return (
    <div className="space-y-5">
      <div className="overflow-x-auto">
        <Tabs<Filter>
          layoutId="company-invite-filter"
          value={filter}
          onChange={setFilter}
          tabs={[
            { value: 'all', label: 'Tümü', count: all.length },
            { value: 'Pending', label: 'Bekliyor', count: count('Pending') },
            { value: 'Accepted', label: 'Kabul', count: count('Accepted') },
            { value: 'Declined', label: 'Red', count: count('Declined') },
          ]}
        />
      </div>
      {shown.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Mail />}
            title={all.length ? 'Bu durumda davet yok' : 'Henüz davet göndermediniz'}
            description={all.length ? undefined : 'Adaylar sekmesinden uygun öğrencileri bulup davet edebilirsiniz.'}
          />
        </Card>
      ) : (
        <motion.ul key={filter} variants={stagger} initial="hidden" animate="show" className="space-y-3">
          {shown.map((i) => (
            <motion.li key={i.invitationId} variants={fadeUp} className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft">
              <Avatar name={i.studentName} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">{i.studentName}</p>
                  <StatusPill status={i.status} />
                </div>
                <p className="text-sm font-medium text-primary">{i.postingTitle ?? 'Genel davet'}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{i.message}</p>
                <time dateTime={i.sentAt} title={formatDate(i.sentAt)} className="mt-2 block text-xs text-muted-foreground">{timeAgo(i.sentAt)}</time>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}
