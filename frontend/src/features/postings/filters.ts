import { isAxiosError } from 'axios';
import { getErrorMessage } from '../../lib/errors';
import type { Posting, WorkModel } from '../../lib/types';

export const WORK_MODELS: WorkModel[] = ['Remote', 'Hybrid', 'On-Site'];
export type Tab = 'tum' | 'ozel';
export type Sort = 'uyum' | 'az' | 'sirket';

export interface Filters {
  tab: Tab;
  q: string;
  loc: string;
  wm: WorkModel[];
  skills: string[];
  sort: Sort;
}

export const lowerTr = (s: string) => s.toLocaleLowerCase('tr-TR');

const list = (v: string | null) => (v ? v.split(',').filter(Boolean) : []);

export function readFilters(p: URLSearchParams, isStudent: boolean): Filters {
  const tab: Tab = isStudent && p.get('tab') === 'ozel' ? 'ozel' : 'tum';
  const rawSort = p.get('sort');
  const sort: Sort = rawSort === 'az' || rawSort === 'sirket' || (rawSort === 'uyum' && tab === 'ozel') ? rawSort : tab === 'ozel' ? 'uyum' : 'az';
  return {
    tab,
    q: p.get('q') ?? '',
    loc: p.get('loc') ?? '',
    wm: list(p.get('wm')).filter((w): w is WorkModel => (WORK_MODELS as string[]).includes(w)),
    skills: list(p.get('skills')),
    sort,
  };
}

export function activeFilterCount(f: Filters) {
  return (f.q ? 1 : 0) + (f.loc ? 1 : 0) + f.wm.length + f.skills.length;
}

export function applyFilters<T extends Posting & { matchScore?: number }>(items: T[], f: Filters): T[] {
  const q = lowerTr(f.q.trim());
  const skills = f.skills.map(lowerTr);
  const out = items.filter((p) => {
    if (f.loc && p.location !== f.loc) return false;
    if (f.wm.length && (!p.workModel || !f.wm.includes(p.workModel))) return false;
    const own = p.skills.map(lowerTr);
    if (skills.length && !skills.every((s) => own.includes(s))) return false;
    if (q && !lowerTr([p.title, p.company, p.description, ...p.skills].join(' ')).includes(q)) return false;
    return true;
  });
  const cmp = (a: string, b: string) => a.localeCompare(b, 'tr-TR');
  if (f.sort === 'uyum') return out.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
  if (f.sort === 'sirket') return out.sort((a, b) => cmp(a.company, b.company) || cmp(a.title, b.title));
  return out.sort((a, b) => cmp(a.title, b.title));
}

export function uniqueLocations(items: Posting[]) {
  return [...new Set(items.map((p) => p.location).filter((l): l is string => !!l))].sort((a, b) => a.localeCompare(b, 'tr-TR'));
}

export function topSkills(items: Posting[], n = 10) {
  const counts = new Map<string, number>();
  for (const p of items) for (const s of p.skills) counts.set(s, (counts.get(s) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([s]) => s);
}

// unwrap() isSuccess=false durumunda düz Error fırlatır; getErrorMessage yalnızca axios hatalarını okur.
export function errorText(e: unknown) {
  return e instanceof Error && !isAxiosError(e) && e.message ? e.message : getErrorMessage(e);
}
