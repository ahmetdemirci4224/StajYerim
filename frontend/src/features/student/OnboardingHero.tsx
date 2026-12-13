import { motion } from 'motion/react';
import { ArrowRight, Briefcase, GraduationCap, Send, Sparkles, UserRound } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Display';
import { fadeUp, stagger } from '../../components/motion/variants';

const steps = [
  { icon: UserRound, title: 'Profil', text: 'Üniversite, bölüm ve tercihlerini ekle.' },
  { icon: Sparkles, title: 'Yetenekler', text: 'Bildiğin teknolojileri seviyeleriyle seç.' },
  { icon: Send, title: 'Başvuru', text: 'Sana en uygun ilanlara tek tıkla başvur.' },
];

const float = (delay: number) => ({
  animate: { y: [0, -8, 0] },
  transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' as const, delay },
});

export function OnboardingHero({ onStart }: { onStart: () => void }) {
  return (
    <Card glass className="relative overflow-hidden p-6 sm:p-10">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-28 left-1/3 size-72 rounded-full bg-accent/15 blur-3xl" />

      <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
        <motion.div variants={stagger} initial="hidden" animate="show">
          <motion.p variants={fadeUp} className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
            <Sparkles className="size-3.5" aria-hidden /> 3 adımda hazırsın
          </motion.p>
          <motion.h2 variants={fadeUp} className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
            Hayalindeki stajı bulmak için profilini oluştur
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-3 max-w-xl text-muted-foreground">
            Profilin olmadan sana özel ilan önerileri ve eşleşme skorları hesaplanamaz. Birkaç dakikanı ayır, şirketler de seni bulsun.
          </motion.p>

          <motion.ol variants={fadeUp} className="mt-7 grid gap-3 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="relative rounded-xl border border-border bg-card/70 p-4">
                <span className="flex items-center gap-2">
                  <span className="grid size-7 place-items-center rounded-full bg-primary text-xs font-bold text-on-primary">{i + 1}</span>
                  <s.icon className="size-4.5 text-primary" aria-hidden />
                  <span className="font-semibold">{s.title}</span>
                </span>
                <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </motion.ol>

          <motion.div variants={fadeUp} className="mt-7">
            <Button size="lg" onClick={onStart} rightIcon={<ArrowRight className="size-4.5" />}>Profilimi Oluştur</Button>
          </motion.div>
        </motion.div>

        {/* İkon kompozisyonu: dekoratif */}
        <div aria-hidden className="relative mx-auto hidden size-72 lg:block">
          <div className="absolute inset-6 rounded-full border border-dashed border-primary/30" />
          <div className="absolute inset-16 rounded-full border border-border" />
          <motion.div {...float(0)} className="absolute left-1/2 top-1/2 grid size-28 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-3xl bg-linear-to-br from-primary to-accent text-white shadow-glow">
            <GraduationCap className="size-14" />
          </motion.div>
          <motion.div {...float(0.6)} className="absolute left-2 top-10 grid size-14 place-items-center rounded-2xl border border-border bg-card text-primary shadow-lift">
            <UserRound className="size-7" />
          </motion.div>
          <motion.div {...float(1.2)} className="absolute right-0 top-16 grid size-14 place-items-center rounded-2xl border border-border bg-card text-accent shadow-lift">
            <Sparkles className="size-7" />
          </motion.div>
          <motion.div {...float(1.8)} className="absolute bottom-6 left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-2xl border border-border bg-card text-success shadow-lift">
            <Briefcase className="size-7" />
          </motion.div>
        </div>
      </div>
    </Card>
  );
}
