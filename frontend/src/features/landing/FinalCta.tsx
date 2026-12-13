import { Reveal } from '../../components/motion';
import { Ctas } from './Ctas';

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="mx-auto max-w-7xl px-4 sm:px-6">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-blue-700 to-indigo-700 px-6 py-16 text-center text-white shadow-lift sm:px-12 sm:py-20">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -left-24 -top-24 size-80 rounded-full bg-white/15 blur-3xl" />
            <div className="absolute -bottom-32 -right-16 size-96 rounded-full bg-accent/30 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          </div>
          <h2 id="cta-title" className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">
            Doğru eşleşme bir profil uzağında.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-blue-50">
            Ücretsiz hesabını oluştur; uyum skorunu gör, başvur ya da aday keşfetmeye hemen başla.
          </p>
          <Ctas onBrand className="mt-10 justify-center" />
        </div>
      </Reveal>
    </section>
  );
}
