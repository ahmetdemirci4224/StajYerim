import { useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { Plus, Sparkles, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, EmptyState, ErrorState, Skeleton, SkillLevel } from '../../components/ui/Display';
import { Modal } from '../../components/ui/Overlay';
import { SkillCombobox } from '../../components/ui/SkillCombobox';
import { useConfirm } from '../../components/ui/confirm';
import { skillsApi, studentApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import { useQuery } from '../../lib/useQuery';
import { cn } from '../../lib/cn';
import type { StudentSkill } from '../../lib/types';
import { levelLabel, levelLabels } from './profileUtils';

export function SkillsPanel({ skills, onChange }: { skills: StudentSkill[]; onChange: (skills: StudentSkill[]) => void }) {
  const confirm = useConfirm();
  // null: kapalı, 'new': ekleme, StudentSkill: seviye düzenleme
  const [editing, setEditing] = useState<StudentSkill | 'new' | null>(null);
  const sorted = [...skills].sort((a, b) => b.proficiencyLevel - a.proficiencyLevel || a.skillName.localeCompare(b.skillName, 'tr'));

  const remove = async (s: StudentSkill) => {
    if (!(await confirm({ title: `${s.skillName} kaldırılsın mı?`, description: 'Bu yetenek profilinden ve eşleşme hesabından çıkarılır.', confirmText: 'Kaldır', danger: true }))) return;
    try {
      await studentApi.removeSkill(s.skillId);
      onChange(skills.filter((x) => x.skillId !== s.skillId));
      toast.success(`${s.skillName} kaldırıldı`);
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Card className="p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Yetenekler</h2>
          <p className="text-sm text-muted-foreground">Seviyeni değiştirmek için bir yeteneğe tıkla.</p>
        </div>
        <Button size="sm" leftIcon={<Plus className="size-4" />} onClick={() => setEditing('new')} className="h-11 sm:h-9">Yetenek Ekle</Button>
      </div>

      {skills.length === 0 ? (
        <EmptyState
          className="py-8"
          icon={<Sparkles />}
          title="Henüz yetenek eklemedin"
          description="En az 3 yetenek eklemek, eşleşme skorunu belirgin şekilde artırır."
          action={<Button variant="outline" leftIcon={<Plus className="size-4" />} onClick={() => setEditing('new')}>İlk yeteneğini ekle</Button>}
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {sorted.map((s) => (
              <motion.li
                key={s.skillId}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.15 } }}
                className="group relative"
              >
                <button
                  type="button"
                  onClick={() => setEditing(s)}
                  aria-label={`${s.skillName}, ${levelLabel(s.proficiencyLevel)}. Seviyeyi değiştir`}
                  className="flex min-h-16 w-full flex-col items-start gap-2 rounded-xl border border-border bg-background/60 p-3.5 pr-12 text-left transition-[border-color,box-shadow] hover:border-primary/50 hover:shadow-soft"
                >
                  <span className="font-semibold">{s.skillName}</span>
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    <SkillLevel level={s.proficiencyLevel} />
                    {levelLabel(s.proficiencyLevel)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void remove(s)}
                  aria-label={`${s.skillName} yeteneğini kaldır`}
                  className="absolute right-1.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <SkillModal
        editing={editing}
        existing={skills}
        onClose={() => setEditing(null)}
        onSaved={(s) => {
          onChange(skills.some((x) => x.skillId === s.skillId) ? skills.map((x) => (x.skillId === s.skillId ? s : x)) : [...skills, s]);
          setEditing(null);
        }}
      />
    </Card>
  );
}

function SkillModal({ editing, existing, onClose, onSaved }: {
  editing: StudentSkill | 'new' | null;
  existing: StudentSkill[];
  onClose: () => void;
  onSaved: (s: StudentSkill) => void;
}) {
  const open = editing !== null;
  const isNew = editing === 'new';
  const all = useQuery(skillsApi.all, [], { enabled: open && isNew });
  const [skillId, setSkillId] = useState<number | null>(null);
  const [level, setLevel] = useState(3);
  const [saving, setSaving] = useState(false);
  const [lastEditing, setLastEditing] = useState(editing);

  // Modal her açıldığında seçimleri sıfırla (render sırasında, effect'siz).
  if (editing !== lastEditing) {
    setLastEditing(editing);
    setSkillId(null);
    setLevel(editing && editing !== 'new' ? editing.proficiencyLevel : 3);
  }

  const targetId = isNew ? skillId : editing?.skillId ?? null;

  const save = async () => {
    if (targetId == null) return;
    const name = isNew ? all.data?.find((s) => s.id === targetId)?.name ?? '' : (editing as StudentSkill).skillName;
    setSaving(true);
    try {
      await studentApi.addSkill({ skillId: targetId, proficiencyLevel: level });
      toast.success(isNew ? `${name} eklendi` : `${name} seviyesi güncellendi`);
      onSaved({ skillId: targetId, skillName: name, proficiencyLevel: level });
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isNew ? 'Yetenek ekle' : `${editing?.skillName ?? ''} seviyesi`}
      description={isNew ? 'Yeteneği seç ve kendini dürüstçe değerlendir.' : 'Bu yetenekteki seviyeni güncelle.'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Vazgeç</Button>
          <Button onClick={() => void save()} loading={saving} disabled={targetId == null}>{isNew ? 'Ekle' : 'Güncelle'}</Button>
        </>
      }
    >
      <div className="space-y-6">
        {isNew && (
          all.loading ? <Skeleton className="h-[4.25rem]" />
            : all.error ? <ErrorState message={all.error} onRetry={all.reload} />
              : <SkillCombobox skills={all.data ?? []} value={skillId} onChange={setSkillId} excludeIds={existing.map((s) => s.skillId)} />
        )}
        <LevelPicker value={level} onChange={setLevel} />
      </div>
    </Modal>
  );
}

// 5 parçalı seviye seçici; radio semantiği ve ok tuşlarıyla gezinme.
function LevelPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = Math.min(5, Math.max(1, value + delta));
    onChange(next);
    e.currentTarget.querySelector<HTMLElement>(`[data-level="${next}"]`)?.focus();
  };
  return (
    <div>
      <p id="level-label" className="mb-2 text-sm font-medium">Seviye</p>
      <div role="radiogroup" aria-labelledby="level-label" onKeyDown={onKey} className="grid grid-cols-5 gap-1 rounded-xl bg-muted p-1">
        {levelLabels.map((label, i) => {
          const lvl = i + 1;
          const active = lvl === value;
          return (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              data-level={lvl}
              onClick={() => onChange(lvl)}
              className={cn('relative min-h-11 rounded-lg px-1 text-xs font-semibold transition-colors sm:text-sm', active ? 'text-on-primary' : 'text-muted-foreground hover:text-foreground')}
            >
              {active && <motion.span layoutId="level-pill" className="absolute inset-0 rounded-lg bg-primary shadow-soft" transition={{ type: 'spring', damping: 30, stiffness: 380 }} />}
              <span className="relative">{label}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex justify-center"><SkillLevel level={value} /></div>
    </div>
  );
}
