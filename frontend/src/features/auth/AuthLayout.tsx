import { lazy, Suspense, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';
import { AlertCircle, ArrowLeft, GraduationCap, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { fadeUp, stagger } from '../../components/motion/variants';

const AuthScene = lazy(() => import('../../components/three/AuthScene'));

const LG_QUERY = '(min-width: 1024px)';
const subscribeLg = (cb: () => void) => {
  const mq = window.matchMedia(LG_QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
// Marka paneli lg altında gizli: three.js chunk'ı mobilde hiç indirilmesin.
const useIsLg = () => useSyncExternalStore(subscribeLg, () => window.matchMedia(LG_QUERY).matches, () => false);

const benefits = [
  { icon: Target, title: 'Yetenek bazlı eşleşme', text: 'Becerilerine en uygun ilanlar önüne gelsin.' },
  { icon: Sparkles, title: 'Yapay zekâ asistanı', text: 'Profilini ve başvurularını güçlendirecek öneriler al.' },
  { icon: ShieldCheck, title: 'Doğrulanmış hesaplar', text: 'Öğrenciler ve şirketler e-posta doğrulamasıyla katılır.' },
];

interface AuthLayoutProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** Her artışta form kartı hafifçe yatay sallanır (hata geri bildirimi). */
  shakeKey?: number;
}

export function AuthLayout({ title, description, children, footer, shakeKey = 0 }: AuthLayoutProps) {
  const isLg = useIsLg();
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    if (!shakeKey || reduce || !scope.current) return;
    animate(scope.current, { x: [0, -10, 9, -6, 4, 0] }, { duration: 0.42 });
  }, [shakeKey, reduce, animate, scope]);

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="relative hidden w-[46%] max-w-170 overflow-hidden bg-linear-to-br from-primary via-primary-hover to-accent text-on-primary lg:flex">
        {/* Statik gradyan her zaman altta; 3D sahne yüklenince üstüne biner. */}
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,rgb(255_255_255/0.25),transparent_55%),radial-gradient(ellipse_at_90%_90%,rgb(0_0_0/0.25),transparent_60%)]" />
        {isLg && (
          <div aria-hidden className="absolute inset-0">
            <Suspense fallback={null}>
              <AuthScene />
            </Suspense>
          </div>
        )}
        <div aria-hidden className="absolute inset-0 bg-black/15" />

        <div className="relative z-10 flex w-full flex-col justify-between p-10 xl:p-14">
          <Link to="/" className="inline-flex w-fit items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight">
            <span className="grid size-10 place-items-center rounded-xl border border-white/30 bg-white/15 backdrop-blur-md">
              <GraduationCap className="size-5.5" aria-hidden />
            </span>
            StajYerim
          </Link>

          <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-md space-y-8">
            <motion.h2 variants={fadeUp} className="text-4xl leading-tight font-bold tracking-tight text-balance xl:text-5xl">
              Kariyerinin ilk adımı doğru eşleşmeyle başlar.
            </motion.h2>
            <ul className="space-y-3">
              {benefits.map(({ icon: Icon, title, text }) => (
                <motion.li
                  key={title}
                  variants={fadeUp}
                  className="flex items-start gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/20">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-sm text-white/90">{text}</span>
                  </span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <p className="text-sm text-white/85">Öğrencileri ve şirketleri yetenekleriyle buluşturan staj platformu.</p>
        </div>
      </aside>

      <main className="relative flex flex-1 flex-col px-5 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="group inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden />
            Ana sayfa
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 rounded-lg font-bold tracking-tight lg:hidden">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-on-primary">
              <GraduationCap className="size-4.5" aria-hidden />
            </span>
            StajYerim
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <div ref={scope} className="w-full max-w-md">
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="show"
              className="rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-lift sm:p-8"
            >
              <motion.header variants={fadeUp} className="mb-6 space-y-1.5">
                <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
              </motion.header>
              {children}
            </motion.div>
            {footer && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.35 } }}
                className="mt-6 text-center text-sm text-muted-foreground"
              >
                {footer}
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

/** Kartın stagger girişine katılan öğe. */
export function AuthItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={fadeUp} className={className}>
      {children}
    </motion.div>
  );
}

/** Form üstündeki animasyonlu API hata kutusu. */
export function AuthAlert({ message, children }: { message: string | null; children?: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.div
          key="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden"
        >
          <div role="alert" className="mb-5 flex gap-3 rounded-xl border border-destructive/30 bg-destructive-soft p-3.5 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4.5 shrink-0" aria-hidden />
            <div className="space-y-1.5">
              <p className="font-medium">{message}</p>
              {children}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
