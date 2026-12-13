import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Mail } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { authApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import { homePathFor, useAuth } from '../../lib/session';
import { AuthAlert, AuthItem, AuthLayout } from './AuthLayout';
import { PasswordInput } from './PasswordField';

const schema = z.object({
  email: z.string().trim().min(1, 'E-posta adresi zorunludur.').pipe(z.email('Geçerli bir e-posta adresi girin.')),
  password: z.string().min(1, 'Şifre zorunludur.'),
});

interface LocationState {
  from?: string;
  email?: string;
}

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const state = (location.state ?? {}) as LocationState;
  const [apiError, setApiError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { email: state.email ?? '', password: '' },
  });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setApiError(null);
    try {
      const { token } = await authApi.login({ email: email.toLowerCase(), password });
      const session = login(token);
      if (!session) throw new Error('invalid token');
      navigate(state.from ?? homePathFor(session.role), { replace: true });
    } catch (err) {
      setApiError(getErrorMessage(err, 'Giriş yapılamadı. Lütfen tekrar deneyin.'));
      setShake((s) => s + 1);
    }
  });

  const needsVerify = apiError?.includes('doğrulayın');
  const verifyHref = `/dogrula?email=${encodeURIComponent(getValues('email').trim().toLowerCase())}`;

  return (
    <AuthLayout
      title="Tekrar hoş geldin"
      description="Hesabına giriş yaparak kaldığın yerden devam et."
      shakeKey={shake}
      footer={
        <>
          Hesabın yok mu?{' '}
          <Link to="/kayit" className="font-semibold text-primary hover:underline">
            Ücretsiz kayıt ol
          </Link>
        </>
      }
    >
      <AuthAlert message={apiError}>
        {needsVerify && (
          <Link to={verifyHref} className="inline-flex items-center gap-1 font-semibold underline underline-offset-2">
            E-postamı şimdi doğrula <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        )}
      </AuthAlert>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <AuthItem>
          <Input
            label="E-posta"
            type="email"
            autoComplete="email"
            placeholder="ornek@universite.edu.tr"
            leftIcon={<Mail />}
            error={errors.email?.message}
            {...register('email')}
          />
        </AuthItem>
        <AuthItem>
          <PasswordInput
            label="Şifre"
            autoComplete="current-password"
            placeholder="Şifreni gir"
            error={errors.password?.message}
            {...register('password')}
          />
        </AuthItem>
        <AuthItem className="pt-2">
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting} rightIcon={<ArrowRight className="size-4" aria-hidden />}>
            {isSubmitting ? 'Giriş yapılıyor…' : 'Giriş yap'}
          </Button>
        </AuthItem>
      </form>
    </AuthLayout>
  );
}
