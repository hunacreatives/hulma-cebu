import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '../../../lib/cms';

const SLIDE_MS = 5000;
const MAX_SLIDES = 6;

/**
 * "Get Inspired" hero slider: one large project photo at a time, the project
 * name in a pill at the bottom left, and indicators at the bottom right. The
 * active indicator fills up while the slide is showing; when it is full the
 * next slide comes in. It keeps playing on hover, and it can be swiped on phones.
 */
export default function FeaturedProjects() {
  const { projects: all } = useProjects();
  const featured = all.filter((p) => p.featured);
  const slides = (featured.length >= 3
    ? featured
    : [...featured, ...all.filter((p) => !p.featured)].slice(0, 5)
  ).slice(0, MAX_SLIDES);

  const [active, setActive] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setIsVisible(true),
      { threshold: 0.15 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  // Keep the index valid if the project list changes (e.g. when the CMS answers).
  useEffect(() => {
    if (active >= slides.length) setActive(0);
  }, [slides.length, active]);

  if (slides.length === 0) return null;

  const go = (i: number) => setActive((i + slides.length) % slides.length);

  return (
    <section ref={sectionRef} id="inspiration" className="pt-2 pb-14 md:pb-24 bg-hulma-ghost">
      <div className="max-w-[1400px] mx-auto px-4 text-center">
        {/* Label pill */}
        <span
          className={`inline-block px-4 py-1.5 mb-6 md:mb-8 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[10px] md:text-[11px] tracking-wide transition-all duration-800 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          Get Inspired
        </span>

        {/* Slider */}
        <div
          className={`relative w-full aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9] rounded-[24px] md:rounded-[32px] overflow-hidden bg-hulma-taupe/20 transition-all duration-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{ transitionDelay: '100ms' }}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
            touchX.current = null;
          }}
        >
          {slides.map((p, i) => (
            <Link
              key={p.id}
              to={`/project/${p.slug}`}
              aria-hidden={i !== active}
              tabIndex={i === active ? 0 : -1}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                i === active ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={p.image}
                alt={p.imageAlt || p.name}
                loading={i === 0 ? 'eager' : 'lazy'}
                className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
                  i === active ? 'scale-100' : 'scale-105'
                }`}
                style={{ objectPosition: p.imagePosition || 'center' }}
              />
            </Link>
          ))}

          {/* Shade so the pill and indicators stay readable on bright photos */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 z-[2] bg-gradient-to-t from-black/35 to-transparent" />

          {/* Project name */}
          <Link
            to={`/project/${slides[active].slug}`}
            className="absolute left-4 bottom-4 md:left-6 md:bottom-6 z-[3] max-w-[60%] truncate px-4 md:px-5 py-1.5 rounded-full border border-white/40 bg-white/15 backdrop-blur-md text-white text-[11px] md:text-xs tracking-wide hover:bg-white/25 transition-colors"
          >
            {slides[active].name}
          </Link>

          {/* Indicators */}
          {slides.length > 1 && (
            <div className="absolute right-4 bottom-5 md:right-6 md:bottom-8 z-[3] flex items-center gap-1.5">
              {slides.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Show ${p.name}`}
                  aria-current={i === active}
                  onClick={() => go(i)}
                  className={`relative h-1.5 rounded-full overflow-hidden cursor-pointer transition-all duration-500 ${
                    i === active ? 'w-12 md:w-16 bg-white/40' : 'w-1.5 bg-white/60 hover:bg-white'
                  }`}
                >
                  {i === active && (
                    <span
                      key={`${p.id}-${active}`}
                      className="absolute inset-0 origin-left bg-white rounded-full"
                      style={{
                        animation: `slide-progress ${SLIDE_MS}ms linear forwards`,
                        animationPlayState: isVisible ? 'running' : 'paused',
                      }}
                      onAnimationEnd={() => go(active + 1)}
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
