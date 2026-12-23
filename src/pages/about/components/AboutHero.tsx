import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { progress, useScrollLinked } from './useScrollLinked';

const QUOTE: { text: string; strong?: boolean }[] = [
  { text: 'Not everything should be standard.' },
  { text: 'Especially the spaces we shape.', strong: true },
];

/**
 * Words light up one by one as the quote scrolls up the screen, like the
 * statements on apple.com.
 */
function LitQuote() {
  const ref = useRef<HTMLQuoteElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>('[data-w]'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const t = clamp((vh * 0.85 - el.getBoundingClientRect().top) / (vh * 0.4));
      words.forEach((w, i) => {
        w.style.opacity = String(0.22 + 0.78 * clamp(t * words.length - i));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <blockquote
      ref={ref}
      className="max-w-3xl mx-auto text-[26px] sm:text-[32px] md:text-[44px] leading-[1.12] tracking-[-0.01em] [text-wrap:balance]"
    >
      {QUOTE.map((line, li) => (
        <span key={li} className={`block ${line.strong ? 'font-semibold' : 'font-light'}`}>
          {line.text.split(' ').map((w, i) => (
            <Fragment key={i}>
              <span data-w className="transition-opacity duration-300">
                {w}
              </span>{' '}
            </Fragment>
          ))}
        </span>
      ))}
    </blockquote>
  );
}

/**
 * Full-bleed hero plus the dark statement band under it, built like the About
 * Fiberglass page. The band draws the hero's rounded bottom corners in its own
 * colour so the photo appears to sit on it.
 */
export default function AboutHero() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const cornerRefs = useRef<(SVGSVGElement | null)[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Apple-style zoom-out tied to the scroll position: the photo starts a little
  // oversized and full-bleed, then eases back to its true size while its sides
  // draw in to a rounded card. The band's smooth bottom corners travel in with
  // the sides, so the photo keeps one continuous shape throughout.
  const measure = useCallback(() => {
    const section = sectionRef.current;
    return section ? progress(window.scrollY, 0, section.offsetHeight * 0.85) : 0;
  }, []);
  const apply = useCallback((t: number) => {
    const frame = frameRef.current;
    const img = imgRef.current;
    const copy = copyRef.current;
    if (!frame || !img || !copy) return;
    const phone = window.innerWidth < 768;
    const side = t * (phone ? 12 : 36);
    const radius = t * (phone ? 22 : 32);
    frame.style.clipPath = `inset(0px ${side}px 0px ${side}px round ${radius}px ${radius}px 0px 0px)`;
    img.style.transform = `scale(${1.1 - 0.1 * t})`;
    copy.style.transform = `translate3d(0, ${-t * 36}px, 0)`;
    copy.style.opacity = String(1 - t * 0.6);
    // The corners overlap the card edge by a hair so no sliver of photo shows
    // through the anti-aliased seam at in-between positions.
    const shift = Math.max(0, side - 1.5);
    const [left, right] = cornerRefs.current;
    if (left) left.style.transform = `translateX(${shift}px)`;
    if (right) right.style.transform = `translateX(${-shift}px) scaleX(-1)`;
  }, []);
  useScrollLinked(measure, apply);

  return (
    <>
      <section
        ref={sectionRef}
        className="relative z-20 h-[60vh] min-h-[400px] md:h-[72vh] md:min-h-[520px] overflow-hidden bg-[#3B3C3C]"
      >
        <div ref={frameRef} className="absolute inset-0 overflow-hidden will-change-[clip-path]">
          <img
            ref={imgRef}
            src="/images/site/about-hero-ribs-001.webp"
            srcSet="/images/site/about-hero-ribs-001-1600.webp 1600w, /images/site/about-hero-ribs-001-2400.webp 2400w, /images/site/about-hero-ribs-001.webp 3840w"
            sizes="(orientation: portrait) 100vh, 100vw"
            decoding="async"
            alt="Flowing white ribs of a sculptural building facade"
            className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
            fetchPriority="high"
          />
          {/* Warm taupe tint, then a soft shade behind the title so white text stays readable. */}
          <div className="absolute inset-0 bg-hulma-brown/45 mix-blend-multiply" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.34),rgba(0,0,0,0.1)_70%)]" />
        </div>
        <div ref={copyRef} className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-10 md:pb-16 text-center text-white">
          <h1
            className={`text-[32px] sm:text-4xl md:text-5xl font-serif font-black [text-shadow:0_2px_24px_rgba(0,0,0,0.3)] opacity-0-init ${isVisible ? 'animate-fade-up' : ''}`}
            style={{ animationDelay: '150ms' }}
          >
            About Hulma
          </h1>
          <p
            className={`mt-2 md:mt-3 text-sm md:text-base font-medium text-white/90 [text-shadow:0_1px_12px_rgba(0,0,0,0.35)] opacity-0-init ${isVisible ? 'animate-fade-up' : ''}`}
            style={{ animationDelay: '320ms' }}
          >
            Custom fiberglass, made in Cebu.
          </p>
        </div>
      </section>

      <section className="relative z-30 bg-[#3B3C3C]">
        {(['left-0', 'right-0 -scale-x-100'] as const).map((pos, i) => (
          <svg
            key={pos}
            ref={(el) => {
              cornerRefs.current[i] = el;
            }}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className={`absolute bottom-full ${pos} w-16 h-16 md:w-[120px] md:h-[120px] overflow-visible text-[#3B3C3C]`}
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M0 0C0 35.003 0 52.505 6.812 65.874C12.804 77.635 22.365 87.196 34.126 93.188C47.495 100 64.997 100 100 100L100 103L0 103Z"
            />
          </svg>
        ))}
        <figure className="py-24 md:py-36 px-6 text-center text-white">
          <LitQuote />
        </figure>
      </section>
    </>
  );
}
