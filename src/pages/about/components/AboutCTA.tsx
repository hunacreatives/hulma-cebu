import { Link } from 'react-router-dom';
import AnimatedSection from '../../../components/feature/AnimatedSection';
import RevealGroup from '../../../components/feature/RevealGroup';
import Icon, { type IconName } from '../../../components/Icon';
import StepIcon from './StepIcon';
import { BIG_TEXT, DARK, PILL, SOFT, TILE } from './ui';

const ACTIONS: { to: string; icon: IconName; title: string; text: string; cta: string; primary?: boolean }[] = [
  { to: '/contact', icon: 'mail', title: 'Contact us', text: 'Send us your project brief, big or small.', cta: 'Get in touch', primary: true },
  { to: '/book-presentation', icon: 'calendar', title: 'Book a presentation', text: 'Get a walkthrough of our work and process.', cta: 'Book a slot' },
];

export default function AboutCTA() {
  return (
    <section className="max-w-7xl mx-auto px-4 pt-20 md:pt-28 pb-16 md:pb-24">
      <AnimatedSection direction="up" threshold={0.1} className="text-center">
        <span className={PILL}>Work With Us</span>
        <h2 className="mt-3 font-serif font-black leading-[1.05] tracking-[-0.01em] text-[32px] md:text-[44px] lg:text-[52px] text-hulma-brown">
          Your vision. <span className={SOFT}>Our craft.</span>
        </h2>
        <p className={`mt-3 ${BIG_TEXT} ${SOFT} max-w-md mx-auto`}>Your project deserves more than a catalog.</p>
      </AnimatedSection>

      <RevealGroup className="mt-10 md:mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
        {ACTIONS.map((a) => (
          <li key={a.to}>
            <Link
              to={a.to}
              className={`group pop [--pop:1.02] ${TILE} h-full min-h-[250px] md:min-h-[300px] p-7 md:p-10 flex flex-col`}
            >
              <span className="grid place-items-center w-16 h-16 md:w-[76px] md:h-[76px] rounded-[20px] bg-white shadow-[0_2px_14px_rgba(118,108,98,0.08)]">
                <StepIcon name={a.icon} className="text-[32px] md:text-[38px] text-hulma-brown" />
              </span>
              <div className="mt-auto pt-10">
                <h3 className={`font-serif font-black leading-tight tracking-[-0.01em] text-[24px] md:text-[30px] ${DARK}`}>
                  {a.title}
                </h3>
                <p className={`mt-1.5 text-[15px] md:text-[17px] leading-snug ${SOFT}`}>{a.text}</p>
                <span
                  className={`mt-6 inline-flex items-center gap-2 rounded-full pl-5 pr-4 py-2.5 text-[13px] md:text-sm font-semibold transition-colors duration-300 ${
                    a.primary
                      ? 'bg-hulma-brown text-white group-hover:bg-[#5F564D]'
                      : 'bg-white text-hulma-brown shadow-[0_2px_14px_rgba(118,108,98,0.08)] group-hover:bg-hulma-brown group-hover:text-white'
                  }`}
                >
                  {a.cta}
                  <Icon name="arrow-right" className="text-[13px] transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </RevealGroup>
    </section>
  );
}
