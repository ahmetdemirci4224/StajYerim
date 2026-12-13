import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Briefcase, Compass, Home } from 'lucide-react';
import { buttonClass } from '../../components/ui/buttonClass';

const spring = { type: 'spring', stiffness: 260, damping: 18 } as const;

export default function NotFoundPage() {
  const reduce = useReducedMotion();
  return (
    <section className="relative flex min-h-[70dvh] items-center justify-center overflow-hidden px-4 py-20 text-center">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/3 -z-10 size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
      <div>
        <h1 className="sr-only">404 - Sayfa bulunamadı</h1>
        <div aria-hidden className="flex items-center justify-center gap-2 text-[7rem] font-black leading-none tracking-tighter sm:text-[10rem]">
          <motion.span initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay: 0.05 }} className="text-primary">
            4
          </motion.span>
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...spring, delay: 0.15 }}
            className="grid size-24 place-items-center rounded-full bg-accent-soft text-accent sm:size-36"
          >
            <motion.span
              animate={reduce ? undefined : { rotate: [0, 25, -15, 10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="grid place-items-center"
            >
              <Compass className="size-14 sm:size-20" strokeWidth={1.75} />
            </motion.span>
          </motion.span>
          <motion.span initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay: 0.25 }} className="text-primary">
            4
          </motion.span>
        </div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.4 }}>
          <p className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Aradığın sayfa bulunamadı</p>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            Bağlantı eskimiş ya da sayfa taşınmış olabilir. Seni doğru yöne çevirelim.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/" className={buttonClass('primary')}>
              <Home className="size-4" aria-hidden />
              Ana Sayfa
            </Link>
            <Link to="/ilanlar" className={buttonClass('outline')}>
              <Briefcase className="size-4" aria-hidden />
              İlanlara Göz At
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
