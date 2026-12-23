import { useEffect } from 'react';
import { useSEO } from '../../utils/seo';
import Header from '../home/components/Header';
import Footer from '../home/components/Footer';
import AboutHero from './components/AboutHero';
import AboutValues from './components/AboutValues';
import OurStory from './components/OurStory';
import AboutProcess from './components/AboutProcess';
import AboutCTA from './components/AboutCTA';
import BackToTop from '../../components/feature/BackToTop';

export default function AboutPage() {
  useSEO({
    title: 'About HULMA',
    description: 'Hulma is a Cebu studio that designs and builds custom fiberglass pieces for architecture, interiors, and landscapes. 30+ years, 500+ completed projects.',
    keywords: 'about HULMA, fiberglass manufacturer Cebu, architectural materials company, building materials innovation',
    canonical: '/about',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About HULMA',
      description: 'Learn about HULMA\'s commitment to crafting premium fiberglass architectural materials',
      url: `${import.meta.env.VITE_SITE_URL || 'https://example.com'}/about`,
      mainEntity: {
        '@type': 'Organization',
        name: 'HULMA',
        description: 'Premium fiberglass architectural materials manufacturer',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Cebu',
          addressRegion: 'Cebu',
          addressCountry: 'PH',
        },
      },
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white min-h-screen">
      <Header />
      <main>
        <AboutHero />
        <OurStory />
        <AboutValues />
        <AboutProcess />
        <AboutCTA />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
