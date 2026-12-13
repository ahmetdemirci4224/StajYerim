import { lazy } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Avatar, Badge, Card, ProgressRing } from '../../components/ui/Display';
import { SceneBoundary } from '../../components/three/SceneBoundary';
import { easeOutExpo } from '../../components/motion/variants';
import { useAuth } from '../../lib/session';
import { BrowseLink, Ctas } from './Ctas';

// three.js yalnızca bu lazy chunk'ta yüklenir.
const HeroScene = lazy(() => import('../../components/three/HeroScene'));

const words: { text: string; highlight?: boolean }[] = [
  { text: 'Yeteneğin,' },
  { text: 'doğru', highlight: true },
  { text: 'stajla', highlight: true },
  { text: 'buluşsun.' },
];

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.7, ease: easeOutExpo, delay: 0.1 + i * 0.07 } }),
};

// Dekoratif örnek kart: gerçek veri değil, eşleşmeyi anlatan bir illüstrasyon.
function MatchCardMock() {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute bottom-[10%] left-0 hidden w-72 lg:block xl:-left-6"
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, ease: easeOutExpo, delay: 0.9 }}
    >
      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
        <Card glass className="p-4 shadow-lift">
          <div className="flex items-center gap-3">
            <Avatar name="Staj Adayı" size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">Frontend Stajyeri</p>
              <p className="truncate text-xs text-muted-foreground">React · TypeScript · Uzaktan</p>
            </div>
            <ProgressRing value={92} size={52} stroke={5} />
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <Badge tone="success" dot>Yüksek uyum</Badge>
            <span className="text-xs font-medium text-muted-foreground">Yeni eşleşme</span>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}

function NotifyChipMock() {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute right-2 top-[14%] hidden lg:block"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: easeOutExpo, delay: 1.2 }}
    >
      <Card glass className="flex items-center gap-2.5 px-3.5 py-2.5 shadow-lift">
        <span className="grid size-8 place-items-center rounded-xl bg-success-soft text-success">
          <CheckCircle2 className="size-4" />
        </span>
        <span className="text-sm font-semibold">Davet gönderildi</span>
      </Card>
    </motion.div>
  );
}

export function Hero() {
  const { session } = useAuth();
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl items-center gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-10">
        <div className="relative z-10 max-w-2xl">
          <motion.div variants={rise} initial="hidden" animate="show" custom={0}>
            <Badge tone="primary" className="px-3 py-1.5 shadow-soft">
              <Sparkles className="size-3.5" aria-hidden />
              Yapay zeka destekli staj eşleştirme
            </Badge>
          </motion.div>

          <h1 id="hero-title" className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl xl:text-7xl">
            {words.map((w, i) => (
              <motion.span
                key={w.text}
                variants={rise}
                initial="hidden"
                animate="show"
                custom={i + 1}
                className={
                  w.highlight
                    ? 'inline-block bg-gradient-to-r from-primary to-accent bg-clip-text pb-1 text-transparent'
                    : 'inline-block'
                }
              >
                {w.text}
                {i < words.length - 1 && ' '}
              </motion.span>
            ))}
          </h1>

          <motion.p variants={rise} initial="hidden" animate="show" custom={6} className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            StajYerim iki tarafı da dinler: <strong className="font-semibold text-foreground">öğrenciler</strong> yeteneklerine ve
            tercihlerine en uygun stajları, <strong className="font-semibold text-foreground">şirketler</strong> ise ilanlarına en çok
            uyan adayları uyum skoruyla görür.
          </motion.p>

          <motion.div variants={rise} initial="hidden" animate="show" custom={7} className="mt-9">
            <Ctas />
            {!session && <BrowseLink className="mt-5" />}
          </motion.div>
        </div>

        {/* Mobilde sahne metnin arkasında soluk durur; lg'de sağ sütuna geçer. */}
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-35 lg:relative lg:inset-auto lg:z-0 lg:aspect-square lg:w-full lg:opacity-100">
          <div
            aria-hidden
            className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_30%_45%,color-mix(in_oklab,var(--primary)_28%,transparent),transparent_55%),radial-gradient(circle_at_72%_55%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_55%)] blur-2xl"
          />
          <SceneBoundary>
            <HeroScene />
          </SceneBoundary>
          <MatchCardMock />
          <NotifyChipMock />
        </div>
      </div>
    </section>
  );
}
