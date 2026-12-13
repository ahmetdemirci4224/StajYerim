import { useState } from 'react';
import { toast } from 'sonner';
import { Info, Plus, Sparkles } from 'lucide-react';
import { SkillCombobox } from '../../components/ui/SkillCombobox';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { Badge, Skeleton } from '../../components/ui/Display';
import { postingsApi, skillsApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import { useQuery } from '../../lib/useQuery';
import { cn } from '../../lib/cn';

interface Chip { name: string; isMandatory?: boolean }

// İlana yetenek ekler. Backend'de kaldırma uç noktası yok; mevcut yetenekler yalnızca okunur gösterilir.
export function PostingSkillsEditor({ postingId, initialSkills }: { postingId: number; initialSkills: string[] }) {
  const skills = useQuery(() => skillsApi.all(), []);
  const [chips, setChips] = useState<Chip[]>(() => initialSkills.map((name) => ({ name })));
  const [skillId, setSkillId] = useState<number | null>(null);
  const [mandatory, setMandatory] = useState(true);
  const [adding, setAdding] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [createBusy, setCreateBusy] = useState(false);

  const list = skills.data ?? [];
  const taken = new Set(chips.map((c) => c.name.toLocaleLowerCase('tr-TR')));
  const excludeIds = list.filter((s) => taken.has(s.name.toLocaleLowerCase('tr-TR'))).map((s) => s.id);

  const add = async () => {
    const skill = list.find((s) => s.id === skillId);
    if (!skill) return;
    setAdding(true);
    try {
      await postingsApi.addSkill(postingId, { skillId: skill.id, isMandatory: mandatory });
      setChips((c) => [...c, { name: skill.name, isMandatory: mandatory }]);
      setSkillId(null);
      toast.success(`${skill.name} eklendi.`);
    } catch (e) {
      toast.error(getErrorMessage(e, 'Yetenek eklenemedi.'));
    } finally {
      setAdding(false);
    }
  };

  const create = async () => {
    const name = newName.trim();
    if (name.length < 2) return;
    setCreateBusy(true);
    try {
      const id = await skillsApi.create({ name });
      await skills.reload();
      setSkillId(id);
      setNewName('');
      setCreating(false);
      toast.success(`"${name}" yeteneği oluşturuldu ve seçildi.`);
    } catch (e) {
      toast.error(getErrorMessage(e, 'Yetenek oluşturulamadı. Aynı isimde bir yetenek olabilir.'));
    } finally {
      setCreateBusy(false);
    }
  };

  return (
    <section aria-labelledby="posting-skills-title" className="space-y-4">
      <div>
        <h3 id="posting-skills-title" className="flex items-center gap-2 font-bold">
          <Sparkles className="size-4.5 text-primary" aria-hidden /> Aranan Yetenekler
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">Eklediğiniz yetenekler adaylarla uyum skorunu belirler.</p>
      </div>

      <div className="flex min-h-11 flex-wrap gap-2" aria-live="polite">
        {chips.length === 0 ? (
          <p className="text-sm text-muted-foreground">Henüz yetenek eklenmedi.</p>
        ) : (
          chips.map((c) => (
            <span key={c.name} className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-3 pr-1 text-sm font-medium">
              {c.name}
              {c.isMandatory === undefined ? (
                <Badge>Mevcut</Badge>
              ) : (
                <Badge tone={c.isMandatory ? 'accent' : 'neutral'}>{c.isMandatory ? 'Zorunlu' : 'Opsiyonel'}</Badge>
              )}
            </span>
          ))
        )}
      </div>

      <div className="space-y-3 rounded-2xl border border-border bg-muted/40 p-4">
        {skills.loading ? (
          <Skeleton className="h-11 w-full" />
        ) : skills.error ? (
          <p role="alert" className="text-sm text-destructive">
            Yetenek listesi yüklenemedi.{' '}
            <button type="button" onClick={() => void skills.reload()} className="font-semibold underline underline-offset-4">Tekrar dene</button>
          </p>
        ) : (
          <SkillCombobox skills={list} value={skillId} onChange={setSkillId} excludeIds={excludeIds} label="Yetenek ekle" />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
            <button
              type="button"
              role="switch"
              aria-checked={mandatory}
              onClick={() => setMandatory((m) => !m)}
              className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', mandatory ? 'bg-primary' : 'bg-border')}
            >
              <span className={cn('absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-soft transition-transform', mandatory && 'translate-x-5')} />
            </button>
            Zorunlu
          </label>
          <Button onClick={add} disabled={!skillId} loading={adding} leftIcon={<Plus className="size-4" aria-hidden />}>
            Ekle
          </Button>
        </div>

        {creating ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <Input
              label="Yeni yetenek adı"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void create(); } }}
              placeholder="ör. Kubernetes"
              wrapperClassName="flex-1"
              autoFocus
            />
            <div className="flex gap-2">
              <Button size="md" variant="ghost" onClick={() => { setCreating(false); setNewName(''); }}>Vazgeç</Button>
              <Button size="md" onClick={create} loading={createBusy} disabled={newName.trim().length < 2}>Oluştur</Button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setCreating(true)} className="min-h-11 text-sm font-semibold text-primary hover:underline underline-offset-4">
            Aradığınız yetenek yok mu? Yeni yetenek oluştur
          </button>
        )}
      </div>

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        Eklenen yetenekler şimdilik kaldırılamaz. Aynı yeteneği tekrar eklemek yalnızca zorunluluk durumunu günceller.
      </p>
    </section>
  );
}
