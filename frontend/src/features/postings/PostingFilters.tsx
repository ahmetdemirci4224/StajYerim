import { useId, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Select } from '../../components/ui/Field';
import { cn } from '../../lib/cn';
import { workModelLabel } from '../../lib/format';
import { WORK_MODELS, type Filters, type Sort } from './filters';

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors lg:h-9',
        active ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
      )}
    >
      {active && <Check className="size-3.5" aria-hidden />}
      {children}
    </button>
  );
}

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

interface Props {
  filters: Filters;
  update: (patch: Partial<Filters>) => void;
  locations: string[];
  skills: string[];
  layout: 'bar' | 'stack';
}

export function LocationSelect({ filters, update, locations, labelled }: Pick<Props, 'filters' | 'update' | 'locations'> & { labelled?: boolean }) {
  return (
    <Select
      label={labelled ? 'Konum' : undefined}
      aria-label={labelled ? undefined : 'Konum'}
      value={filters.loc}
      onChange={(e) => update({ loc: e.target.value })}
    >
      <option value="">Tüm konumlar</option>
      {locations.map((l) => <option key={l} value={l}>{l}</option>)}
    </Select>
  );
}

export function SortSelect({ filters, update, labelled }: Pick<Props, 'filters' | 'update'> & { labelled?: boolean }) {
  return (
    <Select
      label={labelled ? 'Sıralama' : undefined}
      aria-label={labelled ? undefined : 'Sıralama'}
      value={filters.sort}
      onChange={(e) => update({ sort: e.target.value as Sort })}
    >
      {filters.tab === 'ozel' && <option value="uyum">Uyum skoru</option>}
      <option value="az">İlan adı (A-Z)</option>
      <option value="sirket">Şirket adı</option>
    </Select>
  );
}

// Çalışma modeli + yetenek çipleri. layout="stack" mobil çekmecede başlıklarla alt alta gösterir.
export function ChipFilters({ filters, update, skills, layout }: Omit<Props, 'locations'>) {
  const groupCls = layout === 'stack' ? 'space-y-3' : 'flex flex-wrap items-center gap-2';
  const headCls = layout === 'stack' ? 'text-sm font-semibold' : 'sr-only';
  const id = useId();
  // URL'den gelen ama popüler listede olmayan seçili yetenekler de kaldırılabilsin.
  const shown = [...new Set([...filters.skills, ...skills])];
  return (
    <div className={layout === 'stack' ? 'space-y-6' : 'flex flex-wrap items-center gap-x-4 gap-y-2'}>
      <div role="group" aria-labelledby={`${id}-wm`} className={groupCls}>
        <p id={`${id}-wm`} className={headCls}>Çalışma modeli</p>
        <div className="flex flex-wrap gap-2">
          {WORK_MODELS.map((w) => (
            <Chip key={w} active={filters.wm.includes(w)} onClick={() => update({ wm: toggle(filters.wm, w) })}>
              {workModelLabel[w]}
            </Chip>
          ))}
        </div>
      </div>
      {shown.length > 0 && (
        <>
          {layout === 'bar' && <span className="hidden h-6 w-px bg-border lg:block" aria-hidden />}
          <div role="group" aria-labelledby={`${id}-sk`} className={groupCls}>
            <p id={`${id}-sk`} className={headCls}>Popüler yetenekler</p>
            <div className="flex flex-wrap gap-2">
              {shown.map((s) => (
                <Chip key={s} active={filters.skills.includes(s)} onClick={() => update({ skills: toggle(filters.skills, s) })}>
                  {s}
                </Chip>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
