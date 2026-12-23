import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '../../utils/seo';
import Header from '../home/components/Header';
import Footer from '../home/components/Footer';

export default function ComingSoonPage() {
  const [isVisible, setIsVisible] = useState(false);

  useSEO({
    title: 'Coming Soon — HULMA',
    description:
      'Something new is taking shape. HULMA\'s full product catalog of premium fiberglass architectural materials is arriving soon.',
    keywords: 'HULMA coming soon, fiberglass materials, architectural surfaces',
    canonical: '/coming-soon',
  });

  useEffect(() => {
    try {
      window.scrollTo(0, 0);
    } catch (err) {
      console.error('Failed to scroll to top:', err);
    }
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const reveal = isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8';

  return (
    <div className="min-h-screen flex flex-col bg-hulma-ghost">
      <Header forceDark />

      {/* Same width and side padding as the nav bar so the edges line up */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 pt-28 md:pt-32 pb-16 md:pb-24">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Photo card */}
          <div
            className={`relative w-full aspect-[4/3] lg:aspect-square rounded-[24px] md:rounded-[32px] overflow-hidden bg-hulma-taupe/20 transition-all duration-1000 ${reveal}`}
          >
            <img
              src="/images/9bcb8ecbc7371b9a0570cc7d81344810.webp"
              alt="Fiberglass material samples in stone, terracotta and limestone finishes"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
            <span className="absolute left-4 bottom-4 md:left-6 md:bottom-6 px-4 md:px-5 py-1.5 rounded-full border border-white/40 bg-white/15 backdrop-blur-md text-white text-[11px] md:text-xs tracking-wide">
              Fiberglass Architectural Materials
            </span>
          </div>

          {/* Text */}
          <div
            className={`text-center lg:text-left transition-all duration-1000 ${reveal}`}
            style={{ transitionDelay: '150ms' }}
          >
            <span className="inline-block px-4 py-1.5 mb-6 md:mb-8 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[10px] md:text-[11px] tracking-wide">
              Coming Soon
            </span>

            <h1 className="text-[22px] sm:text-2xl md:text-3xl lg:text-[32px] xl:text-[40px] font-serif font-black text-hulma-brown leading-[1.1] mb-4 md:mb-5 whitespace-nowrap">
              Our Catalog Is Being Crafted
            </h1>

            <p className="max-w-md lg:max-w-[560px] mx-auto lg:mx-0 text-[13px] md:text-sm text-hulma-brown leading-relaxed mb-3 text-balance">
              Every surface tells a story. We&apos;re curating our full range of fiberglass architectural
              materials, each one designed to transform the spaces you build.
            </p>
            <p className="max-w-md xl:max-w-none xl:whitespace-nowrap mx-auto lg:mx-0 text-xs md:text-[13px] xl:text-xs text-hulma-brown/70 leading-relaxed mb-8 md:mb-10 text-balance">
              While we prepare, we&apos;re happy to walk you through what&apos;s available or talk about your
              next project.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <Link
                to="/contact"
                className="px-6 py-2.5 bg-hulma-green text-white rounded-full text-[11px] md:text-xs font-medium hover:bg-hulma-brown transition-colors whitespace-nowrap cursor-pointer tracking-wide"
              >
                Contact Us
              </Link>
              <Link
                to="/book-presentation"
                className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[11px] md:text-xs whitespace-nowrap hover:bg-hulma-brown hover:text-white transition-colors cursor-pointer"
              >
                Book a Presentation
                <svg
                  viewBox="0 0 16 16"
                  className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 3.5 10.5 8 6 12.5" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
