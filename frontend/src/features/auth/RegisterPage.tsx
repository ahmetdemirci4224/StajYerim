import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { ArrowRight, Building2, GraduationCap, Info, Mail, User } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { authApi } from '../../lib/endpoints';
import { getErrorMessage } from '../../lib/errors';
import { cn } from '../../lib/cn';
import { AuthAlert, AuthItem, AuthLayout } from './AuthLayout';
import { PasswordInput, PasswordStrength } from './PasswordField';
import { passwordRules } from './passwordRules';

type Role = 'student' | 'company';

const isEduEmail = (v: string) => /\.edu(\.tr)?$/.test(v.trim().toLowerCase());

function makeSchema(role: Role) {
  return z
    .object({
      name: z.string().trim().min(3, role === 'student' ? 'Ad soyad en az 3 karakter olmalı.' : 'Şirket adı en az 3 karakter olmalı.'),
      email: z
        .string()
        .trim()
        .min(1, 'E-posta adresi zorunludur.')
        .pipe(z.email('Geçerli bir e-posta adresi girin.'))
        .refine((v) => role === 'company' || isEduEmail(v), 'Öğrenci kaydı için .edu veya .edu.tr uzantılı e-posta gerekir.'),
      password: passwordRules.reduce(
        (s, r) => s.refine(r.test, `Şifre kuralı: ${r.label.toLocaleLowerCase('tr-TR')}.`),
        z.string().min(1, 'Şifre zorunludur.'),
      ),
      confirm: z.string().min(1, 'Şifreyi tekrar girin.'),
      terms: z.boolean().refine((v) => v, 'Devam etmek için kullanım koşullarını kabul etmelisiniz.'),
    })
    .refine((d) => d.password === d.confirm, {
      path: ['confirm'],
      message: 'Şifreler eşleşmiyor.',
      // Diğer alanlarda hata olsa da eşleşme kontrolü çalışsın (zod 4 varsayılanı atlar).
      when: (p) => !p.issues.some((i) => i.path?.[0] === 'password' || i.path?.[0] === 'confirm'),
    });
}

const roles: { value: Role; label: string; icon: typeof User }[] = [
  { value: 'student', label: 'Öğrenci', icon: GraduationCap },
  { value: 'company', label: 'Şirket', icon: Building2 },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState<Role>(params.get('rol') === 'sirket' ? 'company' : 'student');
  const [apiError, setApiError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const schema = useMemo(() => makeSchema(role), [role]);

  const {
    register,
    handleSubmit,
    control,
    trigger,
    getFieldState,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '', confirm: '', terms: false },
  });
  const [email, password] = useWatch({ control, name: ['email', 'password'] });

  // Rol değişince yeni şema ile (resolver render sonrası güncellenir) dokunulmuş alanları yeniden doğrula.
  useEffect(() => {
    if (isSubmitted) void trigger();
    else if (getFieldState('email').isTouched) void trigger(['name', 'email']);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yalnızca rol değişiminde
  }, [role]);

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    setApiError(null);
    const normalized = email.toLowerCase();
    try {
      const res =
        role === 'student'
          ? await authApi.registerStudent({ fullName: name, email: normalized, password })
          : await authApi.registerCompany({ companyName: name, email: normalized, password });
      toast.success(res.message || 'Kayıt başarılı. E-postanıza gelen kodla hesabınızı doğrulayın.');
      navigate(`/dogrula?email=${encodeURIComponent(normalized)}`);
    } catch (err) {
      setApiError(getErrorMessage(err, 'Kayıt tamamlanamadı. Lütfen tekrar deneyin.'));
      setShake((s) => s + 1);
    }
  });

  const isStudent = role === 'student';
  const emailOk = isEduEmail(email);
  const studentHint = email && !errors.email ? (emailOk ? 'Üniversite e-postası doğrulandı.' : undefined) : undefined;

  return (
    <AuthLayout
      title="Hesap oluştur"
      description="Birkaç adımda StajYerim'e katıl."
      shakeKey={shake}
      footer={
        <>
          Zaten hesabın var mı?{' '}
          <Link to="/giris" className="font-semibold text-primary hover:underline">
            Giriş yap
          </Link>
        </>
      }
    >
      <AuthAlert message={apiError} />

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <AuthItem>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-foreground">Hesap türü</legend>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted p-1">
              {roles.map(({ value, label, icon: Icon }) => {
                const active = role === value;
                return (
                  <label
                    key={value}
                    className={cn(
                      'relative flex min-h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors',
                      'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                      active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={value}
                      checked={active}
                      onChange={() => setRole(value)}
                      className="sr-only"
                    />
                    {active && (
                      <motion.span
                        layoutId="auth-role-indicator"
                        className="absolute inset-0 rounded-lg bg-card shadow-soft"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <Icon className="relative size-4" aria-hidden />
                    <span className="relative">{label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </AuthItem>

        <AuthItem>
          <Input
            label={isStudent ? 'Ad Soyad' : 'Şirket Adı'}
            autoComplete={isStudent ? 'name' : 'organization'}
            placeholder={isStudent ? 'Ayşe Yılmaz' : 'Örnek Teknoloji A.Ş.'}
            leftIcon={isStudent ? <User /> : <Building2 />}
            error={errors.name?.message}
            {...register('name')}
          />
        </AuthItem>

        <AuthItem>
          <Input
            label={isStudent ? 'Üniversite e-postası' : 'Kurumsal e-posta'}
            type="email"
            autoComplete="email"
            placeholder={isStudent ? 'ad.soyad@universite.edu.tr' : 'ik@sirket.com'}
            leftIcon={<Mail />}
            error={errors.email?.message}
            hint={isStudent ? studentHint : undefined}
            {...register('email')}
          />
          {isStudent && !errors.email && !emailOk && (
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Info className="size-4 shrink-0" aria-hidden />
              Öğrenciler yalnızca .edu veya .edu.tr uzantılı e-postayla kayıt olabilir.
            </p>
          )}
        </AuthItem>

        <AuthItem className="space-y-3">
          <PasswordInput
            label="Şifre"
            autoComplete="new-password"
            placeholder="En az 8 karakter"
            error={errors.password?.message}
            {...register('password')}
          />
          <PasswordStrength value={password} />
        </AuthItem>

        <AuthItem>
          <PasswordInput
            label="Şifre tekrar"
            autoComplete="new-password"
            placeholder="Şifreni tekrar gir"
            error={errors.confirm?.message}
            {...register('confirm')}
          />
        </AuthItem>

        <AuthItem>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              aria-invalid={!!errors.terms || undefined}
              aria-describedby={errors.terms ? 'terms-error' : undefined}
              className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-primary"
              {...register('terms')}
            />
            <span className="text-muted-foreground">
              <span className="font-medium text-foreground">Kullanım koşullarını</span> kabul ediyorum.
            </span>
          </label>
          {errors.terms && (
            <p id="terms-error" role="alert" className="mt-1 text-sm text-destructive">
              {errors.terms.message}
            </p>
          )}
        </AuthItem>

        <AuthItem className="pt-2">
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting} rightIcon={<ArrowRight className="size-4" aria-hidden />}>
            {isSubmitting ? 'Hesap oluşturuluyor…' : 'Hesap oluştur'}
          </Button>
        </AuthItem>
      </form>
    </AuthLayout>
  );
}
