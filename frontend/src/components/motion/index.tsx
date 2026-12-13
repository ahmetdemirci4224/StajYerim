import { useEffect, useRef, type ReactNode } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { easeOutExpo } from './variants';
import { cn } from '../../lib/cn';

export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: easeOutExpo } }}
      exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
    >
      {children}
    </motion.div>
  );
}

// Görünür olunca aşağıdan belirir (scroll reveal).
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: easeOutExpo, delay }}
    >
      {children}
    </motion.div>
  );
}

// Fareyle hafif 3D eğim (±maxTilt derece). Dokunmatik ve azaltılmış harekette düz kalır.
export function TiltCard({ children, className, maxTilt = 6 }: { children: ReactNode; className?: string; maxTilt?: number }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const sx = useSpring(x, { stiffness: 200, damping: 20 });
  const sy = useSpring(y, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(sy, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(sx, [0, 1], [-maxTilt, maxTilt]);
  // Dururken transform'u tamamen kaldır: kalıcı 3D katman Chromium'da metni bulanık çizer.
  const transform = useTransform([rotateX, rotateY], ([rx, ry]: number[]) =>
    Math.abs(rx) < 0.05 && Math.abs(ry) < 0.05 ? 'none' : `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`,
  );

  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      style={{ transform }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width);
        y.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => { x.set(0.5); y.set(0.5); }}
    >
      {children}
    </motion.div>
  );
}

// Görünür olunca 0'dan hedefe sayar.
export function CountUp({ value, className, duration = 1.2 }: { value: number; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView || !ref.current) return;
    if (reduce) { ref.current.textContent = value.toLocaleString('tr-TR'); return; }
    const controls = animate(0, value, {
      duration,
      ease: easeOutExpo,
      onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('tr-TR'); },
    });
    return () => controls.stop();
  }, [inView, value, duration, reduce]);
  return <span ref={ref} className={cn('tabular-nums', className)}>0</span>;
}
