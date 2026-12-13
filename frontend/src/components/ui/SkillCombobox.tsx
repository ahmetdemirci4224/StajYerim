import { useId, useMemo, useRef, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { cn } from '../../lib/cn';
import type { Skill } from '../../lib/types';

// Aranabilir yetenek seçici (ARIA combobox). excludeIds: zaten seçilmiş yetenekler listelenmez.
export function SkillCombobox({ skills, value, onChange, excludeIds = [], label = 'Yetenek', placeholder = 'Yetenek ara… (ör. React)' }: {
  skills: Skill[];
  value: number | null;
  onChange: (id: number | null) => void;
  excludeIds?: number[];
  label?: string;
  placeholder?: string;
}) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const selected = skills.find((s) => s.id === value);

  const options = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return skills
      .filter((s) => !excludeIds.includes(s.id))
      .filter((s) => !q || s.name.toLocaleLowerCase('tr-TR').includes(q))
      .slice(0, 50);
  }, [skills, excludeIds, query]);

  const pick = (s: Skill) => {
    onChange(s.id);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="relative space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open && options[active] ? `${id}-opt-${options[active].id}` : undefined}
          autoComplete="off"
          value={open ? query : selected?.name ?? query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); if (value) onChange(null); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, options.length - 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            else if (e.key === 'Enter' && open && options[active]) { e.preventDefault(); pick(options[active]); }
            else if (e.key === 'Escape') setOpen(false);
          }}
          className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-3.5 outline-none transition-[border-color,box-shadow] focus:border-primary focus:ring-4 focus:ring-primary/15"
        />
      </div>
      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-lift"
        >
          {options.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-muted-foreground">Eşleşen yetenek yok</li>
          ) : (
            options.map((s, i) => (
              <li
                key={s.id}
                id={`${id}-opt-${s.id}`}
                role="option"
                aria-selected={s.id === value}
                onMouseDown={(e) => { e.preventDefault(); pick(s); }}
                onMouseEnter={() => setActive(i)}
                className={cn('flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm', i === active && 'bg-muted')}
              >
                <span>
                  <span className="font-medium">{s.name}</span>
                  {s.category && <span className="ml-2 text-xs text-muted-foreground">{s.category}</span>}
                </span>
                {s.id === value && <Check className="size-4 text-primary" aria-hidden />}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
