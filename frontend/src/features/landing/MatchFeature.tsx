import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Bot, Check, MapPin, Monitor, Sparkles, Target, X } from 'lucide-react';
import { Badge, Card, ProgressRing } from '../../components/ui/Display';
import { Reveal } from '../../components/motion';
import { easeOutExpo } from '../../components/motion/variants';
import { SectionHeading } from './SectionHeading';

// Örnek: 2 zorunlu (3×) + 2 tercih edilen (1×) yetenek; öğrencide iki zorunlu + bir tercih edilen var → 7/8 = %87,5.
// Tercihler: şehir ✓, çalışma modeli ✓, rol ✗ → 2/3 = %66,7. Toplam = 87,5×0,6 + 66,7×0,4 ≈ %79 (backend MatchCalculator ile aynı formül).
const SKILL = 87.5;
const PREF = 66.7;
const TOTAL = Math.round(SKILL * 0.6 + PREF * 0.4);

function Bar({ label, weight, value, delay, tone }: { label: string; weight: string; value: number; delay: number; tone: 'primary' | 'accent' }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold">
          {label} <span className="font-medium text-muted-foreground">· ağırlık {weight}</span>
        </span>
        <span className="font-bold tabular-nums">%{value.toLocaleString('tr-TR')}</span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          className={tone === 'primary' ? 'h-full rounded-full bg-gradient-to-r from-primary to-primary/70' : 'h-full rounded-full bg-gradient-to-r from-accent to-accent/70'}
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 1.1, ease: easeOutExpo, delay }}
        />
      </div>
    </div>
  );
}

function Check3({ ok, icon, label }: { ok: boolean; icon: ReactNode; label: string }) {
  return (
    <li className="flex items-center gap-2 rounded-lg bg-muted/60 px-2.5 py-2 text-xs font-medium">
      <span className="text-muted-foreground [&>svg]:size-3.5" aria-hidden>{icon}</span>
      <span className="flex-1">{label}</span>
      {ok ? <Check className="size-3.5 text-success" aria-label="uyuyor" /> : <X className="size-3.5 text-destructive" aria-label="uymuyor" />}
    </li>
  );
}

export function MatchFeature() {
  return (
    <section aria-labelledby="match-title" className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading
            id="match-title"
            align="left"
            eyebrow="Yapay zeka eşleştirme"
            title="Uyum skoru: tahmin değil, açıklanabilir bir hesap"
            description="Her ilan–öğrenci çifti için 0–100 arası bir skor hesaplanır. Ne kadar uyduğunu ve nedenini görürsün."
          />
          <Reveal delay={0.1}>
            <ul className="mt-8 space-y-4">
              <li className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary" aria-hidden><Target className="size-5" /></span>
                <div>
                  <h3 className="font-bold">Yetenek uyumu · %60</h3>
                  <p className="mt-1 text-sm text-muted-foreground">İlandaki yetenekler seviyenle karşılaştırılır. Zorunlu yetenekler tercih edilenlerden <strong className="text-foreground">3 kat</strong> ağırlıklıdır; not ortalaması küçük bir bonus ekler.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent" aria-hidden><MapPin className="size-5" /></span>
                <div>
                  <h3 className="font-bold">Tercih uyumu · %40</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Şehir, çalışma modeli (uzaktan, hibrit, ofisten) ve ilgilendiğin roller ilanla eşleşiyor mu?</p>
                </div>
              </li>
            </ul>
          </Reveal>

          {/* AI asistan vurgusu: dekoratif sohbet örneği */}
          <Reveal delay={0.2}>
            <Card className="mt-8 p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white" aria-hidden><Bot className="size-5" /></span>
                <div>
                  <h3 className="font-bold">AI kariyer asistanı</h3>
                  <p className="text-sm text-muted-foreground">Profilini, başvurularını ve ilanları bilerek yanıt verir.</p>
                </div>
              </div>
              <div aria-hidden className="mt-4 space-y-2.5 text-sm">
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-on-primary">Uyum skorumu nasıl yükseltebilirim?</p>
                <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-muted px-3.5 py-2">
                  Baktığın ilanlarda TypeScript zorunlu. Seviyeni 3'e çıkarırsan skorun belirgin şekilde artar.
                </p>
              </div>
            </Card>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <Card className="relative overflow-hidden p-6 shadow-lift sm:p-8">
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/10 blur-3xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <Badge tone="neutral"><Sparkles className="size-3" aria-hidden /> Örnek hesaplama</Badge>
                <p className="mt-3 text-lg font-bold">Frontend Stajyeri ilanı</p>
                <p className="text-sm text-muted-foreground">Bir öğrenci profiliyle karşılaştırma</p>
              </div>
              <ProgressRing value={TOTAL} size={84} stroke={7} />
            </div>

            <div className="relative mt-8 space-y-6">
              <div>
                <Bar label="Yetenek uyumu" weight="%60" value={SKILL} delay={0.1} tone="primary" />
                <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                  <Badge tone="primary">React · zorunlu ✓</Badge>
                  <Badge tone="primary">TypeScript · zorunlu ✓</Badge>
                  <Badge tone="neutral">Tailwind ✓</Badge>
                  <Badge tone="neutral" className="line-through decoration-1">Figma</Badge>
                </div>
              </div>
              <div>
                <Bar label="Tercih uyumu" weight="%40" value={PREF} delay={0.25} tone="accent" />
                <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  <Check3 ok icon={<MapPin />} label="Şehir" />
                  <Check3 ok icon={<Monitor />} label="Çalışma modeli" />
                  <Check3 ok={false} icon={<Target />} label="Rol" />
                </ul>
              </div>
            </div>

            <p className="relative mt-8 rounded-xl border border-dashed border-border px-4 py-3 text-center text-sm text-muted-foreground tabular-nums">
              87,5 × 0,6 + 66,7 × 0,4 ≈ <strong className="text-foreground">%{TOTAL}</strong> uyum
            </p>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
