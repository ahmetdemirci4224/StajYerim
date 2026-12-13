import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Briefcase, Building2, Calendar, GraduationCap, MapPin, Star, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Field';
import { Drawer } from '../../components/ui/Overlay';
import { GithubIcon, LinkedinIcon } from '../../components/ui/icons';
import { studentApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import type { StudentProfile, StudentProfileInput } from '../../lib/types';
import { splitRoles } from './profileUtils';

const isUrl = (v: string) => {
  try {
    return ['http:', 'https:'].includes(new URL(v).protocol);
  } catch {
    return false;
  }
};
const optionalUrl = z.string().trim().refine((v) => v === '' || isUrl(v), 'Geçerli bir adres girin (https://…)');

const schema = z.object({
  university: z.string().trim().min(2, 'Üniversite zorunludur').max(150),
  department: z.string().trim().min(2, 'Bölüm zorunludur').max(150),
  graduationYear: z.string().refine((v) => v === '' || (/^\d{4}$/.test(v) && +v >= 2000 && +v <= 2040), '2000–2040 arasında bir yıl girin'),
  gpa: z.string().refine((v) => v === '' || (!Number.isNaN(+v) && +v >= 0 && +v <= 4), '0 ile 4 arasında olmalı'),
  bio: z.string().max(1000, 'En fazla 1000 karakter'),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  preferredLocation: z.string().trim().max(100),
  preferredWorkModel: z.enum(['', 'Remote', 'Hybrid', 'On-Site']),
  roles: z.array(z.string()),
});
type FormValues = z.infer<typeof schema>;

const orNull = (v: string) => (v.trim() === '' ? null : v.trim());

function toValues(p: StudentProfile | null): FormValues {
  const wm = p?.preferredWorkModel;
  return {
    university: p?.university ?? '',
    department: p?.department ?? '',
    graduationYear: p?.graduationYear?.toString() ?? '',
    gpa: p?.gpa?.toString() ?? '',
    bio: p?.bio ?? '',
    githubUrl: p?.githubUrl ?? '',
    linkedinUrl: p?.linkedinUrl ?? '',
    preferredLocation: p?.preferredLocation ?? '',
    preferredWorkModel: wm === 'Remote' || wm === 'Hybrid' || wm === 'On-Site' ? wm : '',
    roles: splitRoles(p?.interestedRoles ?? null),
  };
}

export function ProfileFormDrawer({ open, onClose, profile, onSaved }: {
  open: boolean;
  onClose: () => void;
  profile: StudentProfile | null;
  onSaved: (p: StudentProfile) => void;
}) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={profile ? 'Profilini düzenle' : 'Profilini oluştur'}
      description="Bilgilerin, sana uygun ilanları eşleştirmek için kullanılır."
    >
      <ProfileForm profile={profile} onCancel={onClose} onSaved={onSaved} />
    </Drawer>
  );
}

function ProfileForm({ profile, onCancel, onSaved }: { profile: StudentProfile | null; onCancel: () => void; onSaved: (p: StudentProfile) => void }) {
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: toValues(profile),
  });
  const bioLength = useWatch({ control, name: 'bio' }).length;

  const onSubmit = async (v: FormValues) => {
    const body: StudentProfileInput = {
      university: v.university.trim(),
      department: v.department.trim(),
      graduationYear: v.graduationYear ? Number(v.graduationYear) : null,
      gpa: v.gpa ? Number(v.gpa) : null,
      bio: orNull(v.bio),
      githubUrl: orNull(v.githubUrl),
      linkedinUrl: orNull(v.linkedinUrl),
      preferredLocation: orNull(v.preferredLocation),
      preferredWorkModel: v.preferredWorkModel || null,
      interestedRoles: v.roles.length ? v.roles.join(', ') : null,
    };
    try {
      const saved = await studentApi.saveProfile(body);
      toast.success('Profilin kaydedildi');
      onSaved(saved);
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      <fieldset className="space-y-4">
        <legend className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Eğitim</legend>
        <Input label="Üniversite" required leftIcon={<Building2 />} placeholder="ör. Orta Doğu Teknik Üniversitesi" error={errors.university?.message} {...register('university')} data-autofocus />
        <Input label="Bölüm" required leftIcon={<GraduationCap />} placeholder="ör. Bilgisayar Mühendisliği" error={errors.department?.message} {...register('department')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Mezuniyet yılı" type="number" inputMode="numeric" min={2000} max={2040} leftIcon={<Calendar />} placeholder="2027" error={errors.graduationYear?.message} {...register('graduationYear')} />
          <Input label="Not ortalaması (GPA)" type="number" inputMode="decimal" min={0} max={4} step={0.01} leftIcon={<Star />} placeholder="3.25" hint="4 üzerinden" error={errors.gpa?.message} {...register('gpa')} />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Hakkında</legend>
        <div>
          <Textarea label="Hakkımda" rows={5} maxLength={1000} placeholder="Kendinden, ilgi alanlarından ve projelerinden kısaca bahset." error={errors.bio?.message} {...register('bio')} />
          <p className={`mt-1 text-right text-xs tabular-nums ${bioLength > 950 ? 'text-warning' : 'text-muted-foreground'}`} aria-live="polite">
            {bioLength}/1000
          </p>
        </div>
        <Input label="GitHub" type="url" leftIcon={<GithubIcon />} placeholder="https://github.com/kullanici" error={errors.githubUrl?.message} {...register('githubUrl')} />
        <Input label="LinkedIn" type="url" leftIcon={<LinkedinIcon />} placeholder="https://linkedin.com/in/kullanici" error={errors.linkedinUrl?.message} {...register('linkedinUrl')} />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Staj tercihleri</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Tercih edilen şehir" leftIcon={<MapPin />} placeholder="ör. İstanbul" error={errors.preferredLocation?.message} {...register('preferredLocation')} />
          <Select label="Çalışma modeli" {...register('preferredWorkModel')}>
            <option value="">Fark Etmez</option>
            <option value="Remote">Uzaktan</option>
            <option value="Hybrid">Hibrit</option>
            <option value="On-Site">Ofisten</option>
          </Select>
        </div>
        <Controller control={control} name="roles" render={({ field }) => <RolesInput value={field.value} onChange={field.onChange} />} />
      </fieldset>

      <div className="sticky bottom-0 -mx-6 -mb-5 flex justify-end gap-3 border-t border-border bg-card/95 px-6 py-4 backdrop-blur">
        <Button variant="ghost" onClick={onCancel}>Vazgeç</Button>
        <Button type="submit" loading={isSubmitting}>Kaydet</Button>
      </div>
    </form>
  );
}

// Yaz + Enter (veya virgül) ile rol çipi ekler; Backspace boş alanda son çipi siler.
function RolesInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState('');
  const add = () => {
    const role = text.trim().replace(/,/g, '');
    if (role && !value.some((r) => r.toLocaleLowerCase('tr-TR') === role.toLocaleLowerCase('tr-TR'))) onChange([...value, role]);
    setText('');
  };
  return (
    <div className="space-y-1.5">
      <label htmlFor="roles-input" className="block text-sm font-medium">İlgilendiğin roller</label>
      <div className="flex min-h-11 flex-wrap items-center gap-2 rounded-xl border border-input bg-card px-2.5 py-1.5 transition-[border-color,box-shadow] focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
        <Briefcase className="ml-1 size-4.5 shrink-0 text-muted-foreground" aria-hidden />
        {value.map((r) => (
          <span key={r} className="inline-flex items-center gap-1 rounded-lg bg-primary-soft py-1 pl-2.5 pr-1 text-sm font-medium text-primary">
            {r}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== r))} aria-label={`${r} rolünü kaldır`} className="grid size-6 place-items-center rounded-md hover:bg-primary/15">
              <X className="size-3.5" aria-hidden />
            </button>
          </span>
        ))}
        <input
          id="roles-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
            else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={add}
          placeholder={value.length ? '' : 'ör. Frontend Geliştirici'}
          aria-describedby="roles-hint"
          className="h-8 min-w-32 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
        />
      </div>
      <p id="roles-hint" className="text-sm text-muted-foreground">Yazıp Enter'a basarak ekle.</p>
    </div>
  );
}
