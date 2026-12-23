import { useEffect, useState } from 'react';
import ContactForm from './ContactForm';
import ContactInfo from './ContactInfo';

export default function ContactSection() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 150);
    return () => clearTimeout(timer);
  }, []);

  const fade = (delay: number) => ({
    className: `transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`,
    style: { transitionDelay: `${delay}ms` },
  });

  return (
    // On laptops and desktops the section fills the window and centers its content in the space
    // below the floating header (which ends 80px down), so the gap above and below is always equal.
    <section className="max-w-7xl mx-auto px-4 pt-28 md:pt-36 pb-24 md:pb-32 lg:min-h-[100svh] lg:flex lg:flex-col lg:justify-center lg:pt-20 lg:pb-0">
      <div className="w-full lg:my-6 grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20">
        <div {...fade(0)}>
          <ContactInfo />
        </div>
        {/* Starts level with the heading; on short screens, level with the pill so the button stays in view */}
        <div className={`lg:pt-[46px] short:pt-0 ${fade(200).className}`} style={fade(200).style}>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
