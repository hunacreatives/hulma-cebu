import { useEffect } from 'react';
import Header from '../home/components/Header';
import Footer from '../home/components/Footer';
import BackToTop from '../../components/feature/BackToTop';
import BookingHero from './components/BookingHero';
import BookingForm from './components/BookingForm';
import { useSEO } from '../../utils/seo';

export default function BookPresentationPage() {
  useSEO({
    title: 'Book a Product Presentation — Hulma Cebu',
    description: 'Schedule a private product presentation to experience HULMA Cebu\'s architectural fiberglass materials in person or virtually. Available for architects, designers, and developers.',
    keywords: 'product presentation, material consultation, architectural fiberglass, design consultation, Cebu fiberglass showroom',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white min-h-screen">
      <Header forceDark />
      <main>
        <BookingHero />
        <BookingForm />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
