import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/Icon';
import { SOFT } from '../../about/components/ui';

/** Closing call to action: plain and centered, Apple-style. */
export default function ContactCTA() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const reveal = (delay: number) => ({
    className: `transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`,
    style: { transitionDelay: `${delay}ms` },
  });

  return (
    <section ref={sectionRef} className="px-6 pt-8 md:pt-12 pb-[136px] md:pb-[220px] text-center">
      <h2
        className={`font-serif font-black text-hulma-brown leading-tight tracking-[-0.01em] whitespace-nowrap text-[26px] sm:text-[32px] md:text-[40px] ${reveal(0).className}`}
        style={reveal(0).style}
      >
        Your vision. <span className={SOFT}>Our craft.</span>
      </h2>
      <p
        className={`mt-3 max-w-lg mx-auto text-[13px] md:text-sm leading-relaxed ${SOFT} ${reveal(120).className}`}
        style={reveal(120).style}
      >
        Ready to talk about your next project?
        <br />
        <span className="whitespace-nowrap">Book a walkthrough of our work and materials.</span>
      </p>
      <div
        className={`mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 ${reveal(240).className}`}
        style={reveal(240).style}
      >
        <Link
          to="/book-presentation"
          className="group press inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-hulma-brown text-white text-xs font-medium whitespace-nowrap cursor-pointer transition-colors duration-300 hover:bg-[#5F564D]"
        >
          Book a Presentation
          <Icon name="arrow-up-right" className="text-xs transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
        <Link
          to="/projects"
          className="group inline-flex items-center gap-1 text-xs font-medium text-hulma-brown whitespace-nowrap underline-offset-4 decoration-1 hover:underline"
        >
          See our projects
          <Icon name="chevron-right" className="text-xs transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
