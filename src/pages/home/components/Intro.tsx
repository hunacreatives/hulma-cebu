import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Intro() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-14 md:py-24 px-6 lg:px-12 bg-hulma-ghost"
    >
      <div className="max-w-4xl mx-auto text-center">
        {/* Label pill */}
        <span
          className={`inline-block px-4 py-1.5 mb-6 md:mb-8 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[10px] md:text-[11px] tracking-wide transition-all duration-800 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          About Hulma
        </span>

        {/* Heading */}
        <h2
          className={`text-xl md:text-2xl lg:text-[28px] font-serif font-black text-hulma-brown mb-3 md:mb-4 leading-tight transition-all duration-800 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{ transitionDelay: '100ms' }}
        >
          Fiberglass, Without Limits
        </h2>

        {/* Body */}
        <div
          className={`text-xs md:text-[13px] lg:text-sm text-hulma-brown font-normal leading-tight mb-6 md:mb-8 mx-auto text-balance transition-all duration-800 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{ transitionDelay: '200ms' }}
        >
          <p>A material that bends to vision, not the other way around.</p>
          <p>
            Lightweight yet <strong className="font-semibold">strong</strong>, precise yet{' '}
            <strong className="font-semibold">expressive</strong>
          </p>
          <p>Fiberglass allows forms, textures, and scales that traditional materials can&apos;t achieve.</p>
        </div>

        <div
          className={`flex flex-col sm:flex-row items-center justify-center gap-5 transition-all duration-800 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{ transitionDelay: '300ms' }}
        >
          <Link
            to="/coming-soon"
            className="px-6 py-2.5 bg-hulma-green text-white rounded-full text-[11px] font-medium hover:bg-hulma-brown transition-all whitespace-nowrap cursor-pointer tracking-wide press"
          >
            Discover Our Materials
          </Link>
          <Link
            to="/projects"
            className="text-hulma-green text-[11px] font-medium hover:text-hulma-orange transition-colors whitespace-nowrap cursor-pointer underline-offset-4 decoration-1 hover:underline tracking-wide"
          >
            Explore Projects
          </Link>
        </div>
      </div>
    </section>
  );
}