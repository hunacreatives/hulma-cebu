import { useEffect, useState } from 'react';
import { PILL, SOFT } from '../../about/components/ui';

/** Plain white page heading, built like the FAQs heading: pill, bold title, soft line. */
export default function BookingHero() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  const reveal = (delay: number) => ({
    className: `opacity-0-init ${isVisible ? 'animate-fade-up' : ''}`,
    style: { animationDelay: `${delay}ms` },
  });

  return (
    <section className="max-w-7xl mx-auto px-4 pt-32 md:pt-36 text-center">
      <div {...reveal(0)}>
        <span className={PILL}>Presentation</span>
      </div>
      <h1
        className={`mt-4 text-[32px] sm:text-4xl md:text-[46px] font-serif font-black text-hulma-brown leading-tight ${reveal(80).className}`}
        style={reveal(80).style}
      >
        Book a Presentation
      </h1>
      <p className={`mt-3 text-sm md:text-base font-medium ${SOFT} ${reveal(160).className}`} style={reveal(160).style}>
        See our work and materials, in person or online.
      </p>
    </section>
  );
}
