import { useEffect, useState } from 'react';
import { useSEO } from '../../utils/seo';
import Header from '../home/components/Header';
import Footer from '../home/components/Footer';
import AnimatedSection from '../../components/feature/AnimatedSection';
import CtaPill from '../../components/feature/CtaPill';
import BackToTop from '../../components/feature/BackToTop';
import RevealGroup from '../../components/feature/RevealGroup';
import Icon, { type IconName } from '../../components/Icon';

const PILL = 'inline-block px-4 py-1.5 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[10px] md:text-[11px] tracking-wide';
const H2 = 'text-xl md:text-2xl lg:text-[28px] font-serif font-black text-hulma-brown leading-tight';

const BENEFITS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'flame', title: 'Fire-Resistant', text: 'Designed with heat-stable resin systems. Safer for hospitality and commercial applications.' },
  { icon: 'weather', title: 'Weatherproof', text: 'Resists sun, rain, humidity, and coastal conditions without cracking or warping.' },
  { icon: 'feather', title: 'Lightweight Strength', text: 'Rigid and impact-resistant despite being significantly lighter than concrete or metal.' },
  { icon: 'spline', title: 'Shape-Flexible', text: 'Can achieve organic curves, seamless forms, and large-scale sculptural pieces with perfect consistency.' },
  { icon: 'sparkles', title: 'Low Maintenance', text: 'Non-corrosive, easy to clean, and keeps its color and finish for years. Ideal for indoor and outdoor use.' },
  { icon: 'bug-off', title: 'Termite-Resistant', text: 'Fiberglass itself is termite-proof. Any wooden subframe or backing used behind it must still be treated.' },
];

type Rating = 'yes' | 'care' | 'no';

const MATERIALS: { name: string; image: string; imageClass?: string; highlight?: boolean }[] = [
  { name: 'Fiberglass', image: '/images/37f7cbc4-ffab-4279-8b37-4e89eceef9f2_new-hulma_1.webp', imageClass: 'scale-150 origin-[90%_45%]', highlight: true },
  { name: 'Wood', image: '/images/site/material-wood-002.webp' },
  { name: 'Concrete', image: '/images/site/material-concrete-002.webp' },
  { name: 'Stone', image: '/images/site/material-stone-002.webp' },
];

// Ratings in material order: Fiberglass, Wood, Concrete, Stone.
const CRITERIA: { label: string; ratings: Rating[] }[] = [
  { label: 'Weather and Moisture Resistance', ratings: ['yes', 'no', 'care', 'care'] },
  { label: 'Weight vs Strength', ratings: ['yes', 'care', 'no', 'no'] },
  { label: 'Design Flexibility', ratings: ['yes', 'care', 'no', 'no'] },
  { label: 'Maintenance Over Time', ratings: ['yes', 'no', 'care', 'no'] },
  { label: 'Termite and Pest Resistance', ratings: ['yes', 'no', 'yes', 'yes'] },
];

const RATING = {
  yes: { color: 'text-[#7AB51D]', label: 'Strong Advantage' },
  care: { color: 'text-[#F2B807]', label: 'Conditional / Requires Care' },
  no: { color: 'text-[#E5484D]', label: 'Limitation' },
} as const;

const WHAT_WE_DO = [
  { title: 'Architectural Elements & Facade Details', image: '/images/site/about-wwd-facade-003.webp' },
  { title: 'Props, Decors & Sculpture Installations', image: '/images/site/about-wwd-interior-003.webp' },
  { title: 'Safari Animals & More', image: '/images/site/about-wwd-safari-001.webp' },
  { title: 'Sculptural Installations', image: '/images/site/about-wwd-sculpture-003.webp' },
  { title: 'Indoor & Outdoor Garden Pots', image: '/images/site/about-wwd-garden-003.webp' },
  { title: 'Holiday Themed Decors', image: '/images/site/about-wwd-holiday-003.webp' },
  { title: 'Indoor & Outdoor Custom Furniture', image: '/images/site/about-wwd-furniture-003.webp' },
  { title: 'Custom Forms from Your Drawings or Concepts', image: '/images/site/about-wwd-custom-003.webp' },
];

/** Solid rating marks, drawn on the same 24px grid and rounded line as the site's icons. */
function RatingIcon({ rating, className = '' }: { rating: Rating; className?: string }) {
  const r = RATING[rating];
  const mark = { fill: 'none', stroke: '#fff', strokeWidth: 2.25, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" className={`inline-block ${r.color} ${className}`} role="img" aria-label={r.label}>
      {rating === 'care' ? (
        <>
          <path fill="currentColor" d="M10.27 3.98a2 2 0 0 1 3.46 0l8.16 14.02A2 2 0 0 1 20.16 21H3.84a2 2 0 0 1-1.73-3l8.16-14.02Z" />
          <path {...mark} d="M12 9.5v4M12 17h.01" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="10" fill="currentColor" />
          <path {...mark} d={rating === 'yes' ? 'm7.75 12.25 2.75 2.75 5.75-6' : 'm9 9 6 6m0-6-6 6'} />
        </>
      )}
    </svg>
  );
}

export default function FiberglassPage() {
  const [isVisible, setIsVisible] = useState(false);

  useSEO({
    title: 'About Fiberglass | HULMA',
    description:
      'Why fiberglass works for architecture, interiors and landscapes: its benefits, how it compares to wood, concrete and stone, and what Hulma makes with it.',
    keywords: 'fiberglass, FRP, fiberglass vs concrete, fiberglass vs wood, fiberglass architectural elements, fiberglass fabrication Cebu',
    canonical: '/fiberglass',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    const t = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Grid tracks for the comparison: label column + one per material.
  const rows = 2 + CRITERIA.length;

  return (
    <div className="bg-white min-h-screen">
      <Header />

      {/* Hero */}
      <section className="relative z-20 h-[60vh] min-h-[400px] md:h-[72vh] md:min-h-[520px] overflow-hidden">
        <img
          src="/images/9d32fd30-bfcf-404e-ad45-fbc99c035bb8_Hulma-Website-About-Us.webp"
          alt="Resin being rolled onto a layer of glass fiber"
          className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
        />
        <div className="absolute inset-0 bg-black/35" />
        <div className="absolute inset-0 flex items-center justify-center px-6 pb-10 md:pb-16">
          <h1
            className={`text-[32px] sm:text-4xl md:text-5xl font-serif font-black text-white text-center [text-shadow:0_2px_24px_rgba(0,0,0,0.3)] opacity-0-init ${isVisible ? 'animate-fade-up' : ''}`}
            style={{ animationDelay: '200ms' }}
          >
            About Fiberglass
          </h1>
        </div>
      </section>

      {/* Dark band. It sits above the hero so it can draw the hero's smooth bottom
          corners (same curve as the home hero) in its own color. The shapes run 3 units
          past the hero's edge so no sliver of photo shows on scaled displays. */}
      <section className="relative z-30 bg-[#3B3C3C]">
        {(['left-0', 'right-0 -scale-x-100'] as const).map((pos) => (
          <svg
            key={pos}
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
        <AnimatedSection direction="up" threshold={0.3}>
          <p className="py-20 md:py-28 px-6 text-center text-white font-light text-lg sm:text-xl md:text-2xl leading-snug">
            Most materials ask you to compromise.
            <br />
            Fiberglass <strong className="font-semibold">doesn&apos;t.</strong>
          </p>
        </AnimatedSection>
      </section>

      {/* Benefits panel */}
      <section className="relative z-20 bg-hulma-ghost">
        <div className="max-w-7xl mx-auto px-4 py-14 md:py-20">
          <AnimatedSection direction="up" threshold={0.15}>
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] gap-6 lg:gap-10 items-center">
              <h2 className={`${H2} text-center lg:text-left`}>
                The benefits of <br className="hidden lg:block" />
                Fiberglass
              </h2>
              <RevealGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 md:gap-3">
                {BENEFITS.map((b) => (
                  <li key={b.title} className="group glow lift bg-white rounded-2xl p-5 md:p-6 flex gap-4 sm:block">
                    <span className="flex-shrink-0 w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-[14px] bg-hulma-ghost text-hulma-brown transition-colors duration-500 group-hover:bg-hulma-brown group-hover:text-white">
                      <Icon name={b.icon} className="text-[22px] md:text-2xl transition-transform duration-700 group-hover:scale-110" strokeWidth={1.5} />
                    </span>
                    <div>
                      <h3 className="sm:mt-4 text-base md:text-lg font-serif font-black text-hulma-brown leading-tight">{b.title}</h3>
                      <p className="mt-1 text-[11px] md:text-xs leading-snug text-hulma-brown/80">{b.text}</p>
                    </div>
                  </li>
                ))}
              </RevealGroup>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Material comparison */}
      <section className="max-w-7xl mx-auto px-4 pt-16 md:pt-24">
        <AnimatedSection direction="up" threshold={0.1}>
          <div className="text-center mb-8 md:mb-10">
            <h2 className={H2}>Material Comparison</h2>
            <p className="mt-1 text-xs md:text-sm text-hulma-brown/80">What performs best in real conditions</p>
          </div>

          <div
            role="table"
            aria-label="Fiberglass compared with wood, concrete and stone"
            className="grid gap-x-1 md:gap-x-2"
            style={{
              gridTemplateColumns: `minmax(0,1.15fr) repeat(${MATERIALS.length}, minmax(0,1fr))`,
              gridTemplateRows: `auto auto repeat(${CRITERIA.length}, minmax(52px, auto))`,
            }}
          >
            {/* Column backgrounds */}
            <div className="rounded-2xl bg-[#F8F7F4]" style={{ gridColumn: 1, gridRow: `1 / ${rows + 1}` }} aria-hidden="true" />
            <div className="rounded-2xl bg-[#E5EBD3]" style={{ gridColumn: 2, gridRow: `1 / ${rows + 1}` }} aria-hidden="true" />

            {/* Header row: names */}
            {MATERIALS.map((m, i) => (
              <div
                key={m.name}
                role="columnheader"
                className={`py-2.5 md:py-3 text-center text-[10px] md:text-xs text-hulma-brown ${m.highlight ? 'font-semibold' : ''}`}
                style={{ gridColumn: i + 2, gridRow: 1 }}
              >
                {m.name}
              </div>
            ))}

            {/* Image row */}
            <div
              className="flex items-center justify-center text-[10px] md:text-xs text-hulma-brown/80"
              style={{ gridColumn: 1, gridRow: 2 }}
            >
              Material
            </div>
            {MATERIALS.map((m, i) => (
              <div key={m.name} className="px-1 md:px-2 pb-2" style={{ gridColumn: i + 2, gridRow: 2 }}>
                <div className="pop [--pop:1.05] relative aspect-square rounded-lg md:rounded-xl overflow-hidden bg-hulma-taupe/20">
                  <div className="absolute inset-0">
                    <img
                      src={m.image}
                      alt={m.name}
                      loading="lazy"
                      className={`absolute inset-0 w-full h-full object-cover ${m.imageClass ?? ''}`}
                    />
                  </div>
                </div>
              </div>
            ))}

            {/* Criteria rows */}
            {CRITERIA.map((c, r) => (
              <div key={c.label} role="row" className="contents">
                <div
                  role="rowheader"
                  className="flex items-center justify-center px-1.5 md:px-4 text-center text-[10px] md:text-xs leading-tight text-hulma-brown"
                  style={{ gridColumn: 1, gridRow: r + 3 }}
                >
                  {c.label}
                </div>
                {/* One line across all material columns, so it runs through the gaps too. */}
                {r < CRITERIA.length - 1 && (
                  <div
                    className="self-end border-b border-hulma-taupe/30"
                    style={{ gridColumn: `2 / ${MATERIALS.length + 2}`, gridRow: r + 3 }}
                    aria-hidden="true"
                  />
                )}
                {c.ratings.map((rating, i) => (
                  <div
                    key={i}
                    role="cell"
                    className="flex items-center justify-center"
                    style={{ gridColumn: i + 2, gridRow: r + 3 }}
                  >
                    <RatingIcon rating={rating} className="text-xl md:text-2xl leading-none" />
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Legend */}
          <dl className="mt-6 md:mt-8 flex flex-col items-end gap-1.5 text-[10px] md:text-[11px] text-hulma-brown/80">
            <dt className="font-semibold text-hulma-brown tracking-wide uppercase">Legend</dt>
            {(Object.keys(RATING) as Rating[]).map((k) => (
              <dd key={k} className="flex items-center gap-2">
                {RATING[k].label}
                <RatingIcon rating={k} className="text-base leading-none" />
              </dd>
            ))}
          </dl>
        </AnimatedSection>
      </section>

      {/* What we do */}
      <section className="max-w-7xl mx-auto px-4 pt-16 md:pt-24">
        <AnimatedSection direction="up" threshold={0.1}>
          <span className={PILL}>What We Do</span>
          <div className="mt-3 mb-6 md:mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-2 md:gap-8">
            <h2 className={H2}>Every form, built from your vision.</h2>
            <p className="text-xs md:text-[13px] leading-snug text-hulma-brown/80 md:text-right md:whitespace-nowrap">
              Hulma designs and fabricates custom fiberglass pieces for <br className="hidden md:block" />
              architecture, interiors, and landscapes. Every piece is made to order.
            </p>
          </div>
          <RevealGroup className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {WHAT_WE_DO.map((w) => (
              <li key={w.title} className="group pop relative aspect-square sm:aspect-[21/20] overflow-hidden rounded-2xl bg-hulma-taupe/20">
                <img
                  src={w.image}
                  alt={w.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/30 to-transparent" />
                <span className="absolute inset-x-2.5 bottom-2.5 md:inset-x-3 md:bottom-3 px-3 py-1.5 rounded-full border border-white/50 bg-white/15 backdrop-blur-md text-white text-[10px] md:text-[11px] leading-tight text-center">
                  {w.title}
                </span>
              </li>
            ))}
          </RevealGroup>
        </AnimatedSection>
      </section>

      <div className="max-w-7xl mx-auto px-4 pt-14 md:pt-20 pb-16 md:pb-24">
        <CtaPill
          title="Discover the Possibilities"
          subtitle="Explore how fiberglass can redefine your space and inspire the future of design."
          to="/contact"
          buttonLabel="Get In Touch"
        />
      </div>

      <Footer />
      <BackToTop />
    </div>
  );
}
