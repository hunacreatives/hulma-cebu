import { Link } from 'react-router-dom';
import AnimatedSection from '../../../components/feature/AnimatedSection';
import Icon from '../../../components/Icon';
import { useSiteSettings } from '../../../lib/cms';
import { SOFT, TILE } from '../../about/components/ui';

/**
 * Ask Calendly to use Hulma's colours. Plans without colour customisation
 * simply ignore these, so the booking still works.
 */
function withHulmaColours(url: string) {
  try {
    const u = new URL(url);
    u.searchParams.set('primary_color', '766c62');
    u.searchParams.set('text_color', '3b3c3c');
    u.searchParams.set('hide_gdpr_banner', '1');
    // Inline mode drops Calendly's grey page background so the card sits on ours.
    u.searchParams.set('embed_type', 'Inline');
    u.searchParams.set('embed_domain', window.location.hostname);
    return u.toString();
  } catch {
    return url;
  }
}

export default function BookingForm() {
  const settings = useSiteSettings();

  return (
    <section className="max-w-7xl mx-auto px-4 pt-10 md:pt-12 pb-16 md:pb-24">
      <AnimatedSection direction="up" threshold={0.05}>
        <div className={`${TILE} p-2 md:p-3`}>
          <iframe
            src={withHulmaColours(settings.calendlyUrl)}
            title="Book a product presentation with Hulma"
            className="block w-full h-[1000px] md:h-[720px] rounded-[16px] bg-white"
          />
        </div>
        <p className={`mt-5 text-sm text-center ${SOFT}`}>
          Prefer to talk first?{' '}
          <Link
            to="/contact"
            className="group inline-flex items-center gap-1 font-semibold text-hulma-brown underline-offset-4 decoration-1 hover:underline"
          >
            Contact us
            <Icon name="chevron-right" className="text-[12px] transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </p>
      </AnimatedSection>
    </section>
  );
}
