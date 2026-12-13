import { useId } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { MapPin } from 'lucide-react';
import { Avatar, Badge, Card, ProgressRing, Skeleton } from '../../components/ui/Display';
import { TiltCard } from '../../components/motion';
import { workModelLabel } from '../../lib/format';
import type { Posting } from '../../lib/types';

export function PostingCard({ posting, matchScore }: { posting: Posting; matchScore?: number }) {
  const titleId = useId();
  const companyId = useId();
  const extra = posting.skills.length - 4;
  return (
    <TiltCard className="h-full">
      <Link
        to={`/ilanlar/${posting.id}`}
        aria-labelledby={titleId}
        aria-describedby={companyId}
        className="group flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-soft transition-[box-shadow,transform,border-color] duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
      >
        <div className="flex items-start gap-3">
          <motion.span layoutId={`posting-${posting.id}-avatar`} className="inline-flex">
            <Avatar name={posting.company} />
          </motion.span>
          <div className="min-w-0 flex-1">
            <p id={companyId} className="truncate text-sm font-medium text-muted-foreground">{posting.company}</p>
            <motion.h3
              layoutId={`posting-${posting.id}-title`}
              id={titleId}
              className="line-clamp-2 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary"
            >
              {posting.title}
            </motion.h3>
          </div>
          {matchScore !== undefined && <ProgressRing value={matchScore} size={48} stroke={5} />}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {posting.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-4" aria-hidden />
              {posting.location}
            </span>
          )}
          {posting.workModel && <Badge tone="primary">{workModelLabel[posting.workModel]}</Badge>}
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground">{posting.description}</p>

        {posting.skills.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5" aria-label="Yetenekler">
            {posting.skills.slice(0, 4).map((s) => (
              <li key={s} className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-foreground">{s}</li>
            ))}
            {extra > 0 && <li className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground">+{extra}</li>}
          </ul>
        )}
      </Link>
    </TiltCard>
  );
}

export function PostingCardSkeleton() {
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <Skeleton className="size-11 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-1/3" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
      <Skeleton className="h-4 w-1/2" />
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>
      <div className="flex gap-1.5">
        <Skeleton className="h-6 w-14" />
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-12" />
      </div>
    </Card>
  );
}
