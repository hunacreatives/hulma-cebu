import { useCallback, useEffect, useRef, useState } from 'react';
import AnimatedSection from '../../../components/feature/AnimatedSection';
import Icon from '../../../components/Icon';
import { BIG_TEXT, DARK, HEAD, PILL, SOFT } from './ui';
import { progress, useScrollLinked } from './useScrollLinked';

const VALUES = [
  {
    label: 'Craft',
    title: 'Made-to-order craft.',
    text: "We don't work from catalogs. Every piece starts from your drawings, sketches, and real project needs.",
    image: '/images/site/about-value-craft-005.webp',
    alt: 'The finished Dosage counter at SM JMall',
    // Phones and tablets centre on the sign; wide screens trim the floor.
    position: 'object-center lg:object-[50%_35%]',
    // Shown as a card pinned to the photo's right edge, so no screen crops it.
    reference: {
      image: '/images/site/about-value-craft-ref-001.webp',
      alt: 'The SketchUp reference drawing the Dosage counter was built from',
    },
  },
  {
    label: 'Freedom',
    title: 'Material freedom.',
    text: 'Fiberglass bends, curves, textures, and scales without asking the design to compromise. What you draw is what we build.',
    image: '/images/site/about-value-freedom-001.webp',
    alt: 'Gloved hands rolling fiberglass mat onto a curved shell in the workshop',
    // Wide photo: centered on bigger screens; on phones it leans left to keep the hands and roller.
    position: 'object-[35%_50%] sm:object-center',
  },
  {
    label: 'Collaboration',
    title: 'Trusted collaboration.',
    text: 'For over 30 years we have worked side by side with architects, designers, and builders. Partners in the process, not just suppliers.',
    image: '/images/site/about-value-collab-008.webp',
    alt: 'A hand sketching a curved form over an architectural floor plan',
    // The pen hand sits in the middle of the photo; wide screens sit a little
    // low to keep more of the sketch.
    position: 'object-center lg:object-[50%_60%]',
  },
];

const DURATION = 6000;

/**
 * Apple-style showcase: one large photo that crossfades between the three
 * principles. A segmented control fills up as it plays, and a play/pause
 * button stops it. It only runs while on screen.
 */
export default function AboutValues() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [reduce, setReduce] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const bleedRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);

  // Apple-style reveal tied to the scroll position: the photo enters full-bleed,
  // edge to edge and slightly oversized, then glides into its rounded card in
  // the page column as it scrolls into place.
  const measure = useCallback(() => {
    const frame = frameRef.current;
    if (!frame) return 1;
    const vh = window.innerHeight;
    return progress(vh - frame.getBoundingClientRect().top, vh * 0.05, vh * 0.75);
  }, []);
  const apply = useCallback((t: number) => {
    const frame = frameRef.current;
    const bleed = bleedRef.current;
    const zoom = zoomRef.current;
    if (!frame || !bleed || !zoom) return;
    const gutter = Math.max(0, frame.getBoundingClientRect().left);
    bleed.style.left = `${-gutter}px`;
    bleed.style.right = `${-gutter}px`;
    bleed.style.borderRadius = '0px';
    bleed.style.clipPath = `inset(0px ${gutter * t}px round ${22 * t}px)`;
    zoom.style.transform = `scale(${1.08 - 0.08 * t})`;
  }, []);
  useScrollLinked(measure, apply);

  useEffect(() => {
    // With reduced motion it never plays on its own: the tabs still switch photos.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReduce(true);
      setPlaying(false);
    }
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = playing && inView;
  const v = VALUES[active];

  return (
    <section className="bg-hulma-ghost overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 py-16 md:py-24">
        <AnimatedSection direction="up" threshold={0.1}>
          <span className={PILL}>What Guides Us</span>
          <h2 className={HEAD}>
            Three principles. <span className={SOFT}>Behind every piece we make.</span>
          </h2>
        </AnimatedSection>

        <div>
          <div ref={frameRef} className="relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[12/5]">
            <div ref={bleedRef} className="absolute inset-0 overflow-hidden rounded-[22px] bg-hulma-taupe/20 will-change-[clip-path]">
              <div ref={zoomRef} className="absolute inset-0 will-change-transform">
                {VALUES.map((item, i) => (
                  <img
                    key={item.image}
                    src={item.image}
                    alt={item.alt}
                    aria-hidden={i !== active}
                    loading="lazy"
                    className={`absolute inset-0 w-full h-full object-cover ${item.position} transition-[opacity,transform] ease-smooth ${
                      i === active ? 'opacity-100 scale-100 duration-[1400ms]' : 'opacity-0 scale-[1.06] duration-[900ms]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {VALUES.map((item, i) =>
              item.reference ? (
                <figure
                  key={item.reference.image}
                  aria-hidden={i !== active}
                  className={`absolute top-3 right-3 sm:top-5 sm:right-5 lg:top-6 lg:right-6 w-[132px] sm:w-[190px] lg:w-[240px] p-1.5 sm:p-2 pb-2 sm:pb-2.5 rounded-[12px] sm:rounded-[14px] bg-white shadow-[0_10px_30px_rgba(20,16,12,0.25),0_2px_6px_rgba(20,16,12,0.12)] transition-[opacity,transform] ease-smooth ${
                    i === active ? 'opacity-100 translate-y-0 duration-[1000ms] delay-300' : 'opacity-0 translate-y-2 duration-[600ms] pointer-events-none'
                  }`}
                >
                  <img
                    src={item.reference.image}
                    alt={item.reference.alt}
                    loading="lazy"
                    className="block w-full aspect-[868/320] rounded-[6px]"
                  />
                  <figcaption className="mt-1.5 sm:mt-2 text-center text-[11px] sm:text-xs lg:text-[13px] font-semibold leading-none text-[#3a342e]">
                    Reference
                  </figcaption>
                </figure>
              ) : null,
            )}
          </div>

          {/* Caption */}
          <div className="mt-7 md:mt-9 min-h-[104px] md:min-h-[84px] text-center" aria-live="polite">
            <p key={active} className={`${BIG_TEXT} md:text-[21px] max-w-2xl mx-auto [text-wrap:balance] animate-fade-up`}>
              <span className={DARK}>{v.title}</span> <span className={SOFT}>{v.text}</span>
            </p>
          </div>

          {/* Controls */}
          <div className="mt-5 md:mt-6 flex items-center justify-center gap-2.5">
            <div className="inline-flex p-1 rounded-full bg-white shadow-[0_2px_12px_rgba(118,108,98,0.08)]">
              {VALUES.map((item, i) => {
                const on = i === active;
                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(i)}
                    className={`relative overflow-hidden px-4 sm:px-5 py-2 rounded-full text-xs md:text-[13px] font-medium transition-colors duration-300 ${
                      on ? 'bg-hulma-taupe/25 text-hulma-brown' : 'text-hulma-brown/60 hover:text-hulma-brown'
                    }`}
                  >
                    {on && !reduce && (
                      <span
                        key={active}
                        aria-hidden="true"
                        className="absolute inset-0 origin-left bg-hulma-taupe/55"
                        style={{
                          animation: `slide-progress ${DURATION}ms linear forwards`,
                          animationPlayState: running ? 'running' : 'paused',
                        }}
                        onAnimationEnd={() => setActive((a) => (a + 1) % VALUES.length)}
                      />
                    )}
                    <span className="relative">{item.label}</span>
                  </button>
                );
              })}
            </div>
            {!reduce && (
            <button
              type="button"
              aria-label={playing ? 'Pause' : 'Play'}
              onClick={() => setPlaying((p) => !p)}
              className="press w-10 h-10 rounded-full grid place-items-center bg-white text-hulma-brown text-[15px] shadow-[0_2px_12px_rgba(118,108,98,0.08)] transition-colors duration-300 hover:bg-hulma-brown hover:text-white"
            >
              <Icon name={playing ? 'pause' : 'play'} fill="currentColor" strokeWidth={0} />
            </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
