import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Info, Mail, MailCheck } from 'lucide-react';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { authApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import { easeOutExpo } from '../../components/motion/variants';
import { AuthAlert, AuthItem, AuthLayout } from './AuthLayout';
import { OtpInput } from './OtpInput';

type Status = 'form' | 'success' | 'already';
const CODE_LENGTH = 6;
const emailSchema = z.string().trim().pipe(z.email());

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const queryEmail = (params.get('email') ?? '').trim().toLowerCase();
  const [email, setEmail] = useState(queryEmail);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('form');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [shake, setShake] = useState(0);
  const [focusKey, setFocusKey] = useState(0);
  const normalized = email.trim().toLowerCase();

  useEffect(() => {
    if (status !== 'success') return;
    const t = window.setTimeout(() => navigate('/giris', { replace: true, state: { email: normalized } }), 1800);
    return () => window.clearTimeout(t);
  }, [status, navigate, normalized]);

  const fail = (message: string) => {
    setError(message);
    setShake((s) => s + 1);
    setCode('');
    setFocusKey((k) => k + 1);
  };

  const submit = async (value: string) => {
    if (submitting) return;
    if (!emailSchema.safeParse(normalized).success) {
      setEmailError('Geçerli bir e-posta adresi girin.');
      return;
    }
    if (value.length !== CODE_LENGTH) {
      setError('Lütfen 6 haneli kodun tamamını girin.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await authApi.verifyEmail({ email: normalized, code: value });
      setStatus('success');
    } catch (err) {
      const message = getErrorMessage(err, 'Doğrulama başarısız. Lütfen tekrar deneyin.');
      if (message.includes('zaten doğrulanmış')) setStatus('already');
      else fail(message);
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submit(code);
  };

  if (status !== 'form') {
    const done = status === 'success';
    return (
      <AuthLayout title={done ? 'E-postanız doğrulandı' : 'Hesabınız zaten doğrulanmış'}>
        <AnimatePresence mode="wait">
          <motion.div
            key={status}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: easeOutExpo }}
            className="flex flex-col items-center gap-5 py-4 text-center"
            role="status"
          >
            <SuccessCheck />
            <p className="text-sm text-muted-foreground">
              {done
                ? 'Harika! Giriş sayfasına yönlendiriliyorsunuz…'
                : 'Bu e-posta adresi daha önce doğrulanmış. Doğrudan giriş yapabilirsiniz.'}
            </p>
            <Button
              size="lg"
              className="w-full"
              rightIcon={<ArrowRight className="size-4" aria-hidden />}
              onClick={() => navigate('/giris', { replace: true, state: { email: normalized } })}
            >
              Giriş yap
            </Button>
          </motion.div>
        </AnimatePresence>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="E-postanı doğrula"
      description={
        queryEmail ? (
          <>
            <span className="font-medium text-foreground">{queryEmail}</span> adresine gönderdiğimiz 6 haneli kodu gir.
          </>
        ) : (
          'E-posta adresini ve sana gönderdiğimiz 6 haneli kodu gir.'
        )
      }
      shakeKey={shake}
      footer={
        <>
          Yanlış adres mi?{' '}
          <Link to="/kayit" className="font-semibold text-primary hover:underline">
            Yeniden kayıt ol
          </Link>
        </>
      }
    >
      <AuthAlert message={error} />

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {!queryEmail && (
          <AuthItem>
            <Input
              label="E-posta"
              type="email"
              autoComplete="email"
              placeholder="ornek@universite.edu.tr"
              leftIcon={<Mail />}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError(null);
              }}
              error={emailError ?? undefined}
            />
          </AuthItem>
        )}

        <AuthItem className="space-y-2">
          <span className="flex items-center gap-2 text-sm font-medium text-foreground">
            <MailCheck className="size-4 text-primary" aria-hidden />
            Doğrulama kodu
          </span>
          <OtpInput
            value={code}
            onChange={(v) => {
              setCode(v);
              if (error) setError(null);
            }}
            onComplete={(v) => void submit(v)}
            length={CODE_LENGTH}
            disabled={submitting}
            invalid={!!error}
            focusKey={focusKey}
          />
        </AuthItem>

        <AuthItem className="pt-1">
          <Button type="submit" size="lg" className="w-full" loading={submitting} disabled={code.length !== CODE_LENGTH}>
            {submitting ? 'Doğrulanıyor…' : 'Doğrula'}
          </Button>
        </AuthItem>

        <AuthItem>
          <p className="flex items-start gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Kod gelmediyse spam/gereksiz klasörünü kontrol edin.
          </p>
        </AuthItem>
      </form>
    </AuthLayout>
  );
}

function SuccessCheck() {
  return (
    <motion.svg
      viewBox="0 0 64 64"
      className="size-20 text-success"
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      aria-hidden
    >
      <circle cx="32" cy="32" r="30" className="fill-success-soft" />
      <motion.circle
        cx="32"
        cy="32"
        r="30"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, ease: easeOutExpo }}
      />
      <motion.path
        d="M20 33l8 8 16-17"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, delay: 0.35, ease: 'easeOut' }}
      />
    </motion.svg>
  );
}
