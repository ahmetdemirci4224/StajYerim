import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { AlertCircle, Send } from 'lucide-react';
import { Modal } from '../../components/ui/Overlay';
import { Button } from '../../components/ui/Button';
import { Select, Textarea } from '../../components/ui/Field';
import { Avatar } from '../../components/ui/Display';
import { invitationsApi, postingsApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import { useQuery } from '../../lib/useQuery';

export interface InviteModalProps {
  open: boolean;
  onClose: () => void;
  student: { studentId: number; fullName: string } | null;
  defaultPostingId?: number;
  onSent?: () => void;
}

const NO_PROFILE = 'Şirket profili bulunamadı';

function template(fullName: string, postingTitle?: string) {
  const first = fullName.trim().split(/\s+/)[0] ?? '';
  const subject = postingTitle ? `"${postingTitle}" ilanımız` : 'şirketimizdeki staj fırsatları';
  return `Merhaba ${first},\n\nProfilinizi inceledik ve ${subject} için sizinle tanışmak isteriz. Uygun olursanız başvurunuzu bekliyoruz.\n\nİyi çalışmalar dileriz.`;
}

export function InviteModal({ open, onClose, student, defaultPostingId, onSent }: InviteModalProps) {
  return (
    <Modal
      open={open && !!student}
      onClose={onClose}
      title="Staj daveti gönder"
      description={student ? `${student.fullName} adlı öğrenciye davet gönderin.` : undefined}
    >
      {student && (
        <InviteForm key={student.studentId} student={student} defaultPostingId={defaultPostingId} onClose={onClose} onSent={onSent} />
      )}
    </Modal>
  );
}

function InviteForm({ student, defaultPostingId, onClose, onSent }: Omit<InviteModalProps, 'open' | 'student'> & { student: { studentId: number; fullName: string } }) {
  const postings = useQuery(() => postingsApi.mine(), []);
  const openPostings = (postings.data ?? []).filter((p) => p.status === 'Open');
  const [postingId, setPostingId] = useState(defaultPostingId ? String(defaultPostingId) : '');
  const [draft, setDraft] = useState<string | null>(null); // null = kullanıcı düzenlemedi, şablon izlenir
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const selectedTitle = openPostings.find((p) => String(p.id) === postingId)?.title;
  const message = draft ?? template(student.fullName, selectedTitle);
  const len = message.trim().length;
  const msgError = len < 10 ? 'Mesaj en az 10 karakter olmalı.' : len > 1000 ? 'Mesaj en fazla 1000 karakter olabilir.' : undefined;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (msgError) return;
    setSending(true);
    setError(null);
    try {
      await invitationsApi.send({ studentId: student.studentId, postingId: postingId ? Number(postingId) : null, message: message.trim() });
      toast.success(`${student.fullName} adlı öğrenciye davet gönderildi.`);
      onSent?.();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/50 p-3">
        <Avatar name={student.fullName} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{student.fullName}</p>
          <p className="text-sm text-muted-foreground">Davet alıcısı</p>
        </div>
      </div>

      <Select
        label="İlan (opsiyonel)"
        value={postingId}
        onChange={(e) => setPostingId(e.target.value)}
        disabled={postings.loading}
        hint={postings.error ? 'İlanlarınız yüklenemedi; genel davet gönderebilirsiniz.' : 'Belirli bir ilana davet edebilir ya da genel davet gönderebilirsiniz.'}
      >
        <option value="">{postings.loading ? 'İlanlar yükleniyor…' : 'Genel davet'}</option>
        {openPostings.map((p) => (
          <option key={p.id} value={p.id}>{p.title}</option>
        ))}
      </Select>

      <div>
        <Textarea
          label="Mesajınız"
          required
          rows={7}
          maxLength={1000}
          value={message}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => setTouched(true)}
          error={touched ? msgError : undefined}
        />
        <p className="mt-1 text-right text-xs tabular-nums text-muted-foreground" aria-live="polite">{len}/1000</p>
      </div>

      {error && (
        <div role="alert" className="flex gap-3 rounded-xl border border-destructive/30 bg-destructive-soft p-3.5 text-sm">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
          <div>
            <p className="font-semibold text-destructive">{error}</p>
            {error.includes(NO_PROFILE) && (
              <p className="mt-1 text-foreground">
                Davet gönderebilmek için önce bir ilan oluşturun.{' '}
                <Link to="/sirket?tab=ilanlar&yeni=1" onClick={onClose} className="font-semibold text-primary underline underline-offset-4">
                  İlan oluştur
                </Link>
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>Vazgeç</Button>
        <Button type="submit" loading={sending} leftIcon={<Send className="size-4" aria-hidden />}>Davet Gönder</Button>
      </div>
    </form>
  );
}
