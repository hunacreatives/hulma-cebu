import { useEffect, useRef, useState } from 'react';
import CtaPill from '../../../components/feature/CtaPill';

// HD gray logos in /public/images/clients, trimmed to the artwork. [width, height]
// is the file's size; it is used to give every logo about the same visual area,
// so wide wordmarks don't overpower square marks. Order follows the homepage design.
const clients: { name: string; slug: string; size: [number, number]; scale?: number }[] = [
  { name: 'Crown Regency Hotel & Towers', slug: 'crown-regency', size: [461, 360] },
  { name: 'Solea', slug: 'solea', size: [640, 238] },
  { name: 'Kenjelo Farm and Recreation Resort', slug: 'kenjelo', size: [428, 360] },
  { name: 'Casino Filipino', slug: 'casino-filipino', size: [640, 308] },
  { name: 'Jpark Island Resort & Waterpark', slug: 'jpark-island', size: [640, 229] },
  { name: 'Fabulous Fifties Cafe', slug: 'fabulous-fifties-cafe', size: [428, 360] },
  { name: 'Wang Shan Lo Chinese Cuisine', slug: 'wang-shan-lo', size: [356, 360] },
  { name: 'The Palace Casino Cebu', slug: 'the-palace-casino', size: [507, 360] },
  { name: 'MOD', slug: 'mod', size: [640, 213] },
  { name: 'LK Bakery', slug: 'lk-bakery', size: [441, 360] },
  { name: 'The Happy Playcafe', slug: 'happy-playcafe', size: [596, 360] },
  { name: 'Dosage', slug: 'dosage', size: [640, 205] },
  { name: 'ANI Landscape Architects', slug: 'ani', size: [307, 360] },
  { name: 'Casa Catalina', slug: 'casa-catalina', size: [640, 123] },
  { name: 'Otzo Design Studio', slug: 'otzo-design-studio', size: [411, 360] },
  { name: 'FS Architects', slug: 'fs-architects', size: [465, 360] },
  { name: 'Atelier de Aurora', slug: 'atelier-aurora', size: [371, 360] },
  { name: 'Andales Chan Design & Construction', slug: 'andales-chan', size: [640, 216] },
  { name: 'Parkmall', slug: 'parkmall', size: [404, 360] },
  { name: 'Cloud Nine Creamery', slug: 'cloud-nine-creamery', size: [312, 360] },
  { name: 'FUSO', slug: 'fuso', size: [380, 360] },
  { name: 'Roble Shipping Inc.', slug: 'roble-shipping', size: [640, 206] },
  { name: 'San Studio', slug: 'san-studio', size: [241, 360], scale: 0.75 }, // solid shape reads heavier
  { name: 'Betterfit Clothing Alteration Shop', slug: 'betterfit', size: [640, 146] },
];

const ROW_SPLIT = Math.ceil(clients.length / 2);
const SECONDS_PER_LOGO = 5.5;

/**
 * One endlessly scrolling row. The logos are listed twice and the strip slides by
 * half its width, so the loop is seamless; spacing is padding inside each cell
 * (not a flex gap) to keep the two halves exactly equal. Hover pauses it.
 * --logo is the height a square logo gets; others scale by 1/√(aspect) so every
 * logo has about the same visual area.
 * Hovering a logo shows its name in a small dark label (instead of the
 * browser's plain title tooltip); the row has extra room above and below so
 * the label isn't cut off by the row's overflow clipping.
 */
function LogoRow({ items, direction }: { items: typeof clients; direction: 'left' | 'right' }) {
  const doubled = [...items, ...items];
  return (
    <div className="group overflow-hidden py-10 -my-10 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
      <ul
        className={`flex w-max ${
          direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'
        } group-hover:[animation-play-state:paused] motion-reduce:animate-none`}
        style={{ animationDuration: `${items.length * SECONDS_PER_LOGO}s` }}
      >
        {doubled.map((c, i) => {
          const copy = i >= items.length;
          const aspect = c.size[0] / c.size[1];
          return (
            <li
              key={`${c.slug}-${i}`}
              aria-hidden={copy || undefined}
              className="flex-shrink-0 w-36 md:w-48 px-3 md:px-5 h-16 md:h-20 flex items-center justify-center"
            >
              <span className="group/logo relative inline-flex max-w-full">
                <img
                  src={`/images/clients/${c.slug}.webp`}
                  alt={copy ? '' : c.name}
                  width={c.size[0]}
                  height={c.size[1]}
                  className="w-auto max-w-full object-contain opacity-80 transition-opacity duration-300 group-hover/logo:opacity-100"
                  style={{ height: `calc(var(--logo) * ${((c.scale ?? 1) / Math.sqrt(aspect)).toFixed(3)})` }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2.5 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-full bg-[#3B3C3C] px-3 py-1.5 text-[10px] md:text-[11px] leading-none text-white opacity-0 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.35)] transition-all duration-300 ease-out group-hover/logo:translate-y-0 group-hover/logo:opacity-100"
                >
                  {c.name}
                  {/* little pointer under the label */}
                  <span className="absolute left-1/2 top-full -mt-1 h-2 w-2 -translate-x-1/2 rotate-45 rounded-[1px] bg-[#3B3C3C]" />
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function Clients() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setIsVisible(true),
      { threshold: 0.1 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const reveal = isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8';

  return (
    <section ref={sectionRef} id="clients" className="pt-4 pb-14 md:pb-24 bg-hulma-ghost">
      <div className="max-w-6xl mx-auto px-4 text-center">
        {/* Label pill */}
        <span
          className={`inline-block px-4 py-1.5 mb-8 md:mb-12 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[10px] md:text-[11px] tracking-wide transition-all duration-800 ${reveal}`}
        >
          Our Clients
        </span>
      </div>

      {/* Logos: two rows scrolling in opposite directions */}
      <div
        className={`flex flex-col gap-6 md:gap-10 [--logo:46px] md:[--logo:60px] transition-all duration-1000 ${reveal}`}
        style={{ transitionDelay: '150ms' }}
      >
        <LogoRow items={clients.slice(0, ROW_SPLIT)} direction="left" />
        <LogoRow items={clients.slice(ROW_SPLIT)} direction="right" />
      </div>

      {/* Call to action: same width and side padding as the nav bar so the edges line up */}
      <div className="max-w-7xl mx-auto px-4">
        <CtaPill
          title="Have something in mind?"
          subtitle="Let's make it real."
          className={`mt-14 md:mt-20 transition-all duration-1000 ${reveal}`}
          style={{ transitionDelay: '300ms' }}
        />
      </div>
    </section>
  );
}
