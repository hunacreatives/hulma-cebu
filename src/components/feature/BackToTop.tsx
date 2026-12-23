import { useEffect, useState } from 'react';

/** Round "back to top" button, bottom-right. Appears once the page is scrolled down a bit. */
export default function BackToTop({ showAfter = 500 }: { showAfter?: number }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > showAfter);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [showAfter]);

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed right-4 bottom-4 md:right-6 md:bottom-6 z-40 w-10 h-10 md:w-11 md:h-11 rounded-full bg-hulma-brown/60 hover:bg-hulma-brown text-white backdrop-blur-md shadow-[0_6px_20px_rgba(0,0,0,0.15)] flex items-center justify-center cursor-pointer transition-all duration-300 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3.5 10 8 5.5 12.5 10" />
      </svg>
    </button>
  );
}
