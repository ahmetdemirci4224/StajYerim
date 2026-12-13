import { CheckCircle2, Circle } from 'lucide-react';
import { Card, ProgressRing } from '../../components/ui/Display';
import { cn } from '../../lib/cn';
import type { StudentProfile } from '../../lib/types';
import { completionPercent, profileChecklist, type CompletionKey } from './profileUtils';

export function ProfileCompletion({ profile, onComplete }: { profile: StudentProfile; onComplete: (key: CompletionKey) => void }) {
  const items = profileChecklist(profile);
  const pct = completionPercent(profile);
  return (
    <Card glass className="p-6">
      <div className="flex items-center gap-4">
        <ProgressRing value={pct} size={76} stroke={7} />
        <div>
          <h2 className="font-bold">Profil gücü</h2>
          <p className="text-sm text-muted-foreground">
            {pct === 100 ? 'Harika! Profilin eksiksiz.' : 'Eksiksiz profiller daha isabetli eşleşir.'}
          </p>
        </div>
      </div>
      <ul className="mt-5 space-y-1">
        {items.map((i) => (
          <li key={i.key} className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-1">
            <span className={cn('flex items-center gap-2.5 text-sm', i.done ? 'text-muted-foreground' : 'font-medium')}>
              {i.done ? <CheckCircle2 className="size-4.5 shrink-0 text-success" aria-hidden /> : <Circle className="size-4.5 shrink-0 text-border" aria-hidden />}
              <span className={cn(i.done && 'line-through decoration-muted-foreground/40')}>{i.label}</span>
              <span className="sr-only">{i.done ? '(tamamlandı)' : '(eksik)'}</span>
            </span>
            {!i.done && (
              <button
                type="button"
                onClick={() => onComplete(i.key)}
                className="min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary-soft"
                aria-label={`${i.label}: tamamla`}
              >
                Tamamla
              </button>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
