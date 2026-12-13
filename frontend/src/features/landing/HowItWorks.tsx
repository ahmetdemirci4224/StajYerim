import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FileText, Megaphone, Send, Sparkles, UserRound, Users } from 'lucide-react';
import { Tabs } from '../../components/ui/Overlay';
import { Reveal } from '../../components/motion';
import { easeOutExpo, fadeUp, stagger } from '../../components/motion/variants';
import { SectionHeading } from './SectionHeading';

type Audience = 'student' | 'company';
interface Step { icon: ReactNode; title: string; text: string }

const steps: Record<Audience, Step[]> = {
  student: [
    { icon: <UserRound />, title: 'Profilini oluştur', text: '.edu e-postanla kaydol; okulunu, bölümünü ve staj tercihlerini (şehir, çalışma modeli, rol) ekle.' },
    { icon: <Sparkles />, title: 'Yeteneklerini ekle', text: 'Bildiğin teknolojileri seviyeleriyle işaretle. Eşleştirme algoritması bunları ilanlarla karşılaştırır.' },
    { icon: <Send />, title: 'Sana özel ilanlara başvur', text: 'Uyum skoruna göre sıralanmış önerileri gör, tek tıkla başvur ve sürecini panelinden takip et.' },
  ],
  company: [
    { icon: <Megaphone />, title: 'İlanını yayınla', text: 'Pozisyonu, konumu, çalışma modelini ve zorunlu / tercih edilen yetenekleri belirle.' },
    { icon: <Users />, title: 'Uyum skoruna göre adayları gör', text: 'Başvuranlar ve havuzdaki öğrenciler ilanına ne kadar uyduklarına göre sıralanır.' },
    { icon: <FileText />, title: 'Davet gönder, işe al', text: 'Beğendiğin adaylara doğrudan davet gönder, başvuruları değerlendir ve kararını bildir.' },
  ],
};

export function HowItWorks() {
  const [tab, setTab] = useState<Audience>('student');
  return (
    <section aria-labelledby="how-title" className="mx-auto max-w-7xl px-4 sm:px-6">
      <SectionHeading id="how-title" eyebrow="Nasıl çalışır?" title="Üç adımda doğru eşleşme" description="İster staj ara, ister stajyer; süreç sade ve şeffaf." />

      <Reveal className="mt-8 flex justify-center">
        <Tabs
          layoutId="landing-how-tabs"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'student', label: 'Öğrenciler için' },
            { value: 'company', label: 'Şirketler için' },
          ]}
        />
      </Reveal>

      <div role="tabpanel" aria-label={tab === 'student' ? 'Öğrenciler için adımlar' : 'Şirketler için adımlar'} className="relative mt-12">
        {/* Adımları bağlayan çizgi: görünür olunca çizilir. */}
        <motion.div
          aria-hidden
          className="absolute left-[16.5%] right-[16.5%] top-7 hidden h-0.5 origin-left rounded-full bg-gradient-to-r from-primary via-primary/50 to-accent md:block"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 1.4, ease: easeOutExpo }}
        />
        <motion.div
          aria-hidden
          className="absolute bottom-10 left-7 top-7 w-0.5 origin-top rounded-full bg-gradient-to-b from-primary via-primary/50 to-accent md:hidden"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 1.4, ease: easeOutExpo }}
        />

        <AnimatePresence mode="wait">
          <motion.ol
            key={tab}
            variants={stagger}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="grid gap-8 md:grid-cols-3 md:gap-6"
          >
            {steps[tab].map((s, i) => (
              <motion.li key={s.title} variants={fadeUp} className="relative flex gap-5 md:flex-col md:items-center md:text-center">
                <div className="relative shrink-0">
                  <span className="grid size-14 place-items-center rounded-2xl border border-border bg-card text-primary shadow-soft [&>svg]:size-6" aria-hidden>
                    {s.icon}
                  </span>
                  <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-primary text-xs font-bold text-on-primary ring-4 ring-background">
                    {i + 1}
                  </span>
                </div>
                <div className="md:mt-2 md:max-w-xs">
                  <h3 className="text-lg font-bold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </AnimatePresence>
      </div>
    </section>
  );
}
