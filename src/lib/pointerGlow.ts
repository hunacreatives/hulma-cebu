/**
 * Feeds the cursor position to any `.glow` card under the pointer, as the CSS
 * variables --glow-x / --glow-y that its soft light follows (see index.css).
 * One listener for the whole page; touch input is ignored.
 */
export function installPointerGlow() {
  if (typeof window === 'undefined' || !window.matchMedia('(hover: hover)').matches) return;
  let frame = 0;
  let last: PointerEvent | null = null;
  const update = () => {
    frame = 0;
    const e = last;
    if (!e) return;
    const el = (e.target as Element | null)?.closest?.('.glow') as HTMLElement | null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--glow-x', `${e.clientX - r.left}px`);
    el.style.setProperty('--glow-y', `${e.clientY - r.top}px`);
  };
  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      last = e;
      if (!frame) frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
}
