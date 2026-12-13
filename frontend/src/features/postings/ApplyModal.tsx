import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '../../components/ui/Overlay';
import { Button } from '../../components/ui/Button';
import { Textarea } from '../../components/ui/Field';
import { applicationsApi } from '../../lib/endpoints';
import { cn } from '../../lib/cn';
import { errorText } from './filters';

const MAX = 2000;

export function ApplyModal({ open, onClose, postingId, title, company, onApplied }: {
  open: boolean;
  onClose: () => void;
  postingId: number;
  title: string;
  company: string;
  onApplied: () => void;
}) {
  const navigate = useNavigate();
  const [letter, setLetter] = useState('');
  const [sending, setSending] = useState(false);
  const formId = 'apply-form';

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      await applicationsApi.apply({ postingId, coverLetter: letter.trim() || undefined });
      setLetter('');
      onApplied();
    } catch (err) {
      const msg = errorText(err);
      if (msg.toLocaleLowerCase('tr-TR').includes('profil')) {
        toast.error(msg, { action: { label: 'Profile git', onClick: () => navigate('/ogrenci?tab=profil') } });
      } else {
        toast.error(msg);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={sending ? () => {} : onClose}
      title="Başvuruyu tamamla"
      description={`${company} · ${title}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={sending}>Vazgeç</Button>
          <Button type="submit" form={formId} loading={sending} leftIcon={<Send className="size-4" aria-hidden />}>Başvuruyu gönder</Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="space-y-2">
        <Textarea
          label="Ön yazı (isteğe bağlı)"
          hint="Kendini kısaca tanıt; bu pozisyonla neden ilgilendiğini ve öne çıkan bir projeni anlat. En fazla 2000 karakter."
          rows={8}
          maxLength={MAX}
          value={letter}
          onChange={(e) => setLetter(e.target.value)}
          placeholder="Merhaba, …"
          data-autofocus
        />
        <p className={cn('text-right text-xs tabular-nums', letter.length >= MAX ? 'text-destructive' : 'text-muted-foreground')} aria-hidden>
          {letter.length}/{MAX}
        </p>
      </form>
    </Modal>
  );
}
