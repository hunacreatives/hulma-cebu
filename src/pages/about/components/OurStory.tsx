import { useCallback, useRef } from 'react';
import AnimatedSection from '../../../components/feature/AnimatedSection';
import RevealGroup from '../../../components/feature/RevealGroup';
import CountUp from './CountUp';
import { BIG_TEXT, DARK, HEAD, PILL, SOFT, TILE } from './ui';
import { progress, useScrollLinked } from './useScrollLinked';

const STORY = [
  {
    lead: 'Rooted in architecture and hands-on fabrication.',
    text: "Instead of forcing ideas into existing products, we built a process that shapes the material around the designer's vision.",
  },
  {
    lead: 'Fiberglass became our medium.',
    text: 'Not for convenience, but for its strength, flexibility, and freedom of form.',
  },
  {
    lead: 'Today, a collaborative studio in Cebu.',
    text: 'We work with architects, interior designers, and builders on projects of every scale, pushing past flat surfaces and predictable finishes.',
  },
];

const WORK = [
  'Architectural walls and façades',
  'Sculptural installations',
  'Animal and art forms',
  'Pots and planters',
  'Decorative objects',
  'Outdoor furniture',
  'Landscape pieces',
];

/**
 * Apple-style bento: a tall portrait, a wide story tile, and two number tiles
 * with their content centred. One radius, one gap, every tile full.
 */
export default function OurStory() {
  const figRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLImageElement>(null);

  // The portrait eases out of a slight zoom as it scrolls into view.
  const measure = useCallback(() => {
    const fig = figRef.current;
    if (!fig) return 1;
    const vh = window.innerHeight;
    return progress(vh - fig.getBoundingClientRect().top, 0, vh * 0.85);
  }, []);
  const apply = useCallback((t: number) => {
    if (portraitRef.current) portraitRef.current.style.transform = `scale(${1.1 - 0.1 * t})`;
  }, []);
  useScrollLinked(measure, apply);

  return (
    <section className="max-w-7xl mx-auto px-4 pt-16 md:pt-24 pb-16 md:pb-24">
      <AnimatedSection direction="up" threshold={0.1}>
        <span className={PILL}>Our Story</span>
        <h2 className={`${HEAD} max-w-3xl`}>
          It started with one question.<br />
          <span className={SOFT}>Why should form be limited by standard sizes?</span>
        </h2>
      </AnimatedSection>

      <RevealGroup className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Founder: the full height of the grid */}
        <li className="col-span-2 lg:col-span-1 lg:row-span-2">
          <figure
            ref={figRef}
            className="relative aspect-[4/5] lg:aspect-auto lg:h-full overflow-hidden rounded-[22px] bg-hulma-taupe/20"
          >
            <img
              ref={portraitRef}
              src="/images/4d2efdee661260035aaa5af8c591651d.webp"
              alt="Raul S. Masaya, founder of Hulma"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-top origin-[50%_25%] will-change-transform"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
            <figcaption className="absolute left-6 bottom-6 md:left-7 md:bottom-7 text-white">
              <span className="block text-[15px] md:text-[17px] font-semibold leading-tight">Raul S. Masaya</span>
              <span className="block text-xs md:text-[13px] text-white/75">Founder</span>
            </figcaption>
          </figure>
        </li>

        {/* Story, with what we make underneath */}
        <li className={`${TILE} col-span-2 p-7 md:p-10 lg:p-12 flex flex-col justify-center`}>
          <div className="space-y-5 md:space-y-6">
            {STORY.map((s) => (
              <p key={s.lead} className={`${BIG_TEXT} max-w-[52ch]`}>
                <span className={DARK}>{s.lead}</span> <span className={SOFT}>{s.text}</span>
              </p>
            ))}
          </div>
          <div className="mt-8 md:mt-10 pt-6 md:pt-8 border-t border-hulma-taupe/40">
            <p className={`text-[13px] md:text-sm font-semibold ${DARK}`}>Our work spans</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {WORK.map((w) => (
                <li key={w} className="px-3.5 py-1.5 rounded-full bg-white text-hulma-brown text-[11px] md:text-xs leading-tight">
                  {w}
                </li>
              ))}
            </ul>
          </div>
        </li>

        {/* Numbers, centred like Apple's highlight tiles */}
        <li className={`${TILE} px-5 py-9 md:py-12 flex flex-col items-center justify-center text-center`}>
          <span className={`text-[13px] md:text-[15px] font-semibold ${SOFT}`}>More than</span>
          <span className="mt-1 font-serif font-black leading-none tracking-[-0.03em] text-[56px] md:text-[80px] bg-gradient-to-b from-hulma-brown to-[#A99C8E] bg-clip-text text-transparent">
            <CountUp to={30} suffix="+" />
          </span>
          <span className={`mt-2 text-[13px] md:text-[15px] font-semibold ${DARK}`}>years in the industry</span>
        </li>
        <li className={`${TILE} px-5 py-9 md:py-12 flex flex-col items-center justify-center text-center`}>
          <span className={`text-[13px] md:text-[15px] font-semibold ${SOFT}`}>More than</span>
          <span className="mt-1 font-serif font-black leading-none tracking-[-0.03em] text-[56px] md:text-[80px] bg-gradient-to-b from-hulma-brown to-[#A99C8E] bg-clip-text text-transparent">
            <CountUp to={500} suffix="+" />
          </span>
          <span className={`mt-2 text-[13px] md:text-[15px] font-semibold ${DARK}`}>completed projects</span>
        </li>
      </RevealGroup>
    </section>
  );
}
