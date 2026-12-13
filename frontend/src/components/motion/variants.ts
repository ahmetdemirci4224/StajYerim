import type { Variants } from 'motion/react';

export const easeOutExpo = [0.16, 1, 0.3, 1] as const;

// Liste girişleri: kapsayıcıya `variants={stagger}` + initial="hidden" animate="show", çocuklara `variants={fadeUp}`.
export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: easeOutExpo } },
};
