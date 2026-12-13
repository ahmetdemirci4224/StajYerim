import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Check } from 'lucide-react';
import { Drawer } from '../../components/ui/Overlay';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Field';
import { ErrorState, Skeleton } from '../../components/ui/Display';
import { postingsApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import { useQuery } from '../../lib/useQuery';
import { cn } from '../../lib/cn';
import type { PostingDetail, PostingInput, WorkModel } from '../../lib/types';
import { PostingSkillsEditor } from './PostingSkillsEditor';
import { ensureOk } from './ensureOk';

// Yerel saatle YYYY-MM-DD (date input biçimi).
function toDateInput(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const schema = z.object({
  title: z.string().trim().min(5, 'Başlık en az 5 karakter olmalı.').max(150, 'Başlık en fazla 150 karakter olabilir.'),
  description: z.string().trim().min(30, 'Açıklama en az 30 karakter olmalı.').max(5000, 'Açıklama en fazla 5000 karakter olabilir.'),
  location: z.string().trim().max(100, 'Konum en fazla 100 karakter olabilir.'),
  workModel: z.enum(['', 'Remote', 'Hybrid', 'On-Site']),
  expiresAt: z.string().refine((v) => !v || v >= toDateInput(new Date()), 'Son başvuru tarihi bugün veya sonrası olmalı.'),
});
type FormValues = z.infer<typeof schema>;

// postingId verilirse düzenleme, verilmezse oluşturma modu.
export function PostingFormDrawer({ open, postingId, onClose, onSaved }: {
  open: boolean;
  postingId: number | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={postingId ? 'İlanı düzenle' : 'Yeni ilan oluştur'}
      description={postingId ? 'İlan bilgilerini güncelleyin ve aranan yetenekleri yönetin.' : 'İki adımda ilanınızı yayına alın.'}
    >
      {postingId ? <EditBody postingId={postingId} onClose={onClose} onSaved={onSaved} /> : <CreateBody onClose={onClose} onSaved={onSaved} />}
    </Drawer>
  );
}

function CreateBody({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [createdId, setCreatedId] = useState<number | null>(null);
  return (
    <div className="space-y-6">
      <ol className="flex items-center gap-3 text-sm font-semibold" aria-label="Adımlar">
        {['İlan bilgileri', 'Aranan yetenekler'].map((label, i) => {
          const done = i === 0 && !!createdId;
          const active = (i === 0 && !createdId) || (i === 1 && !!createdId);
          return (
            <li key={label} className="flex items-center gap-2" aria-current={active ? 'step' : undefined}>
              {i > 0 && <span className="h-px w-6 bg-border" aria-hidden />}
              <span className={cn('grid size-7 place-items-center rounded-full text-xs', done ? 'bg-success text-white' : active ? 'bg-primary text-on-primary' : 'bg-muted text-muted-foreground')}>
                {done ? <Check className="size-4" aria-hidden /> : i + 1}
              </span>
              <span className={active ? 'text-foreground' : 'text-muted-foreground'}>{label}</span>
            </li>
          );
        })}
      </ol>
      {createdId ? (
        <>
          <PostingSkillsEditor postingId={createdId} initialSkills={[]} />
          <div className="flex justify-end border-t border-border pt-4">
            <Button onClick={onClose} leftIcon={<Check className="size-4" aria-hidden />}>Bitir</Button>
          </div>
        </>
      ) : (
        <DetailsForm
          submitLabel="İlanı Oluştur ve Devam Et"
          onCancel={onClose}
          onSubmit={async (input) => {
            const { postingId } = await postingsApi.create(input);
            toast.success('İlan yayına alındı. Şimdi aranan yetenekleri ekleyin.');
            onSaved();
            setCreatedId(postingId);
          }}
        />
      )}
    </div>
  );
}

function EditBody({ postingId, onClose, onSaved }: { postingId: number; onClose: () => void; onSaved: () => void }) {
  const detail = useQuery(() => postingsApi.byId(postingId), [postingId]);
  if (detail.loading) {
    return (
      <div className="space-y-5" aria-busy>
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className={i === 1 ? 'h-40 w-full' : 'h-11 w-full'} />)}
      </div>
    );
  }
  if (detail.error || !detail.data) return <ErrorState message={detail.error ?? 'İlan yüklenemedi.'} onRetry={() => void detail.reload()} />;
  return (
    <div className="space-y-8">
      <DetailsForm
        initial={detail.data}
        submitLabel="Değişiklikleri Kaydet"
        onCancel={onClose}
        onSubmit={async (input) => {
          ensureOk(await postingsApi.update(postingId, input));
          toast.success('İlan güncellendi.');
          onSaved();
        }}
      />
      <div className="border-t border-border pt-6">
        <PostingSkillsEditor postingId={postingId} initialSkills={detail.data.skills} />
      </div>
    </div>
  );
}

function DetailsForm({ initial, submitLabel, onSubmit, onCancel }: {
  initial?: PostingDetail;
  submitLabel: string;
  onSubmit: (input: PostingInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initial?.title ?? '',
      description: initial?.description ?? '',
      location: initial?.location ?? '',
      workModel: initial?.workModel ?? '',
      expiresAt: initial?.expiresAt ? toDateInput(new Date(initial.expiresAt)) : '',
    },
  });
  const descLen = useWatch({ control, name: 'description' }).trim().length;

  const submit = handleSubmit(async (v) => {
    setServerError(null);
    try {
      await onSubmit({
        title: v.title,
        description: v.description,
        location: v.location || undefined,
        workModel: (v.workModel || undefined) as WorkModel | undefined,
        // Gün sonuna kadar geçerli olsun diye yerel 23:59.
        expiresAt: v.expiresAt ? new Date(`${v.expiresAt}T23:59:59`).toISOString() : null,
      });
    } catch (e) {
      setServerError(getErrorMessage(e, e instanceof Error ? e.message : undefined));
    }
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Input label="Başlık" required placeholder="ör. Frontend Geliştirici Stajyer" error={errors.title?.message} {...register('title')} />
      <div>
        <Textarea
          label="Açıklama"
          required
          rows={8}
          placeholder="Stajın kapsamı, sorumluluklar, beklentiler ve sunduklarınız…"
          error={errors.description?.message}
          {...register('description')}
        />
        <p className={cn('mt-1 text-right text-xs tabular-nums', descLen < 30 ? 'text-muted-foreground' : 'text-success')} aria-live="polite">
          {descLen} karakter{descLen < 30 ? ` · en az 30` : ''}
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Konum" placeholder="ör. İstanbul" error={errors.location?.message} {...register('location')} />
        <Select label="Çalışma modeli" error={errors.workModel?.message} {...register('workModel')}>
          <option value="">Belirtilmedi</option>
          <option value="Remote">Uzaktan</option>
          <option value="Hybrid">Hibrit</option>
          <option value="On-Site">Ofisten</option>
        </Select>
      </div>
      <Input
        type="date"
        label="Son başvuru tarihi"
        min={toDateInput(new Date())}
        hint="Boş bırakılırsa süresiz yayında kalır."
        error={errors.expiresAt?.message}
        {...register('expiresAt')}
      />
      {serverError && <p role="alert" className="rounded-xl bg-destructive-soft px-3.5 py-2.5 text-sm font-medium text-destructive">{serverError}</p>}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel}>Vazgeç</Button>
        <Button type="submit" loading={isSubmitting}>{submitLabel}</Button>
      </div>
    </form>
  );
}
