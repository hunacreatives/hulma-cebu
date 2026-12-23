import { useEffect } from 'react';

/** 0 below `from`, 1 above `to`, linear in between. */
export const progress = (value: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));

/** Soft start and soft finish. */
const ease = (t: number) => t * t * (3 - 2 * t);

/** Share of the remaining distance covered each frame: lower is floatier. */
const GLIDE = 0.12;

/**
 * Apple-style scroll-linked motion. `measure` returns where the effect should
 * be for the current scroll position (0 to 1). The effect glides toward that
 * value a little every frame instead of jumping, so wheel notches and quick
 * flicks still read as one continuous movement. `apply` receives the eased
 * value. Nothing runs when the visitor prefers reduced motion, so elements keep
 * their resting styles. Pass stable functions (useCallback).
 */
export function useScrollLinked(measure: () => number, apply: (t: number) => void) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let current = measure();
    let raf = 0;
    apply(ease(current));

    const tick = () => {
      const target = measure();
      const gap = target - current;
      current = Math.abs(gap) < 0.0005 ? target : current + gap * GLIDE;
      apply(ease(current));
      raf = current === target ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [measure, apply]);
}
