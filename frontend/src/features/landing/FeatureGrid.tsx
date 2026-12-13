import type { ReactNode } from 'react';
import { BadgeCheck, Bell, Bot, ListChecks, MailPlus, Wand2 } from 'lucide-react';
import { Reveal, TiltCard } from '../../components/motion';
import { cn } from '../../lib/cn';
import { SectionHeading } from './SectionHeading';

interface Feature { icon: ReactNode; title: string; text: string; wide?: boolean; tone: string }

const features: Feature[] = [
  { icon: <Wand2 />, title: 'Akıllı öneriler', text: 'Profilin değiştikçe güncellenen, uyum skoruna göre sıralanmış staj önerileri. Önce sana en uygun olanları gör.', wide: true, tone: 'bg-primary-soft text-primary' },
  { icon: <Bot />, title: 'AI kariyer asistanı', text: 'Başvuru, profil ve ilanlar hakkında soru sor; sana özel yanıt al.', tone: 'bg-accent-soft text-accent' },
  { icon: <MailPlus />, title: 'Davet sistemi', text: 'Şirketler uygun öğrencilere doğrudan staj daveti gönderebilir.', tone: 'bg-success-soft text-success' },
  { icon: <Bell />, title: 'Anlık bildirimler', text: 'Başvuru durumun ya da yeni bir davet olduğunda hemen haberin olsun.', tone: 'bg-warning-soft text-warning' },
  { icon: <BadgeCheck />, title: '.edu doğrulamalı öğrenciler', text: 'Öğrenci hesapları üniversite e-postasıyla doğrulanır.', tone: 'bg-primary-soft text-primary' },
  { icon: <ListChecks />, title: 'Başvuru takibi', text: 'Bekliyor, inceleniyor, kabul ya da ret: tüm başvurularının durumunu tek panelden izle. Şirketler de adayları aynı yerden yönetir.', wide: true, tone: 'bg-accent-soft text-accent' },
];

export function FeatureGrid() {
  return (
    <section aria-labelledby="features-title" className="mx-auto max-w-7xl px-4 sm:px-6">
      <SectionHeading id="features-title" eyebrow="Özellikler" title="Staj sürecinin tamamı tek yerde" description="Keşiften işe alıma kadar ihtiyacın olan her şey." />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f, i) => (
          <li key={f.title} className={cn(f.wide && 'sm:col-span-2')}>
            <Reveal delay={(i % 3) * 0.06} className="h-full">
              <TiltCard maxTilt={4} className="h-full">
                <div
                  className={cn(
                    'group relative h-full overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-soft transition-shadow duration-300 hover:shadow-lift',
                    f.wide && 'sm:p-8',
                  )}
                >
                  {f.wide && (
                    <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-primary/10 blur-3xl" />
                  )}
                  <span className={cn('relative grid size-12 place-items-center rounded-xl [&>svg]:size-6', f.tone)} aria-hidden>
                    {f.icon}
                  </span>
                  <h3 className={cn('relative mt-5 font-bold', f.wide ? 'text-xl' : 'text-lg')}>{f.title}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                </div>
              </TiltCard>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
