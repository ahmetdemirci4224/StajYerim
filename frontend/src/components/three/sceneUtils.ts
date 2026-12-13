import { useEffect, useRef, useState, type RefObject } from 'react';
import { useReducedMotion } from 'motion/react';

export type Frameloop = 'always' | 'demand' | 'never';

export const isLowEnd = () => window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4;

// Ekran dışındayken ya da sekme gizliyken çizimi durdurur; azaltılmış harekette tek kare çizer.
export function useSceneActivity(ref: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion() ?? false;
  const [onScreen, setOnScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(!!e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  useEffect(() => {
    const on = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  const frameloop: Frameloop = reduced ? 'demand' : onScreen && tabVisible ? 'always' : 'never';
  return { frameloop, reduced };
}

// Pencere genelinde imleç konumu (-1..1). Canvas pointer-events almadığı için kendimiz dinliyoruz.
export function useWindowPointer(enabled: boolean) {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (!enabled) return;
    const on = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, [enabled]);
  return pointer;
}

// Deterministik rastgele (render sırasında Math.random saf değil).
export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const damp = (from: number, to: number, lambda: number, dt: number) => from + (to - from) * (1 - Math.exp(-lambda * dt));
