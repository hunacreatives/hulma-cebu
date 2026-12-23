import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AnimatedSection from '../../../components/feature/AnimatedSection';
import RevealGroup from '../../../components/feature/RevealGroup';
import Icon, { type IconName } from '../../../components/Icon';
import StepIcon from './StepIcon';
import { PILL } from './ui';

// The same steps as the FAQ's "How does the process work?" answer.
const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'lightbulb', title: 'Share your idea.', text: 'A sketch, a drawing, a 3D model, a photo, or just a thought. Send what you have.' },
  { icon: 'ruler', title: 'Review and quote.', text: 'We go through the requirements and prepare a quotation for your project.' },
  { icon: 'clipboard-check', title: 'Finalize the design.', text: 'Every detail is settled and approved before production begins.' },
  { icon: 'layers', title: 'Make the mold.', text: 'Mold making is part of our in-house process for many custom pieces.' },
  { icon: 'hammer', title: 'Build and finish.', text: 'We build the fiberglass piece, then apply the finish you chose.' },
  { icon: 'truck', title: 'Deliver or install.', text: 'Your piece is prepared for delivery or installed on site.' },
];

// Apple.com-style info cards: icon, then a bold title and plain body text,
// all top-aligned.
const CARD = 'snap-start shrink-0 w-[82vw] max-w-[340px] sm:max-w-none sm:w-[340px] md:w-[400px] lg:w-[430px] min-h-[260px] md:min-h-[290px] rounded-[22px] p-8 md:p-10';
const ICON = 'text-[50px] md:text-[60px]';
const TITLE = 'text-[24px] md:text-[28px] font-semibold leading-[1.15] tracking-[-0.015em]';
const BODY = 'mt-3 text-[15px] md:text-[17px] leading-[1.45] tracking-[-0.005em]';

/**
 * Apple-style card shelf: it scrolls sideways (swipe, trackpad or the arrow
 * buttons), starts in line with the page column and runs out to the screen edge.
 */
export default function AboutProcess() {
  const anchorRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const [inset, setInset] = useState(16);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = shelfRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft + el.clientWidth > el.scrollWidth - 8);
  }, []);

  // Line the first card up with the page column at every width.
  useEffect(() => {
    const measure = () => {
      if (anchorRef.current) {
        const el = anchorRef.current;
        setInset(Math.round(el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft)));
      }
      update();
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [update]);

  const page = (dir: 1 | -1) => {
    const el = shelfRef.current;
    const card = el?.querySelector('li');
    if (!el || !card) return;
    const step = card.getBoundingClientRect().width + 16;
    const perView = Math.max(1, Math.floor((el.clientWidth - inset) / step));
    el.scrollBy({ left: dir * step * perView, behavior: 'smooth' });
  };

  return (
    <section className="pt-16 md:pt-24">
      <div ref={anchorRef} className="max-w-7xl mx-auto px-4">
        <AnimatedSection direction="up" threshold={0.1}>
          <span className={PILL}>How We Work</span>
          <h2 className="mt-3 mb-6 md:mb-8 text-xl md:text-2xl lg:text-[28px] font-serif font-black leading-tight text-hulma-brown">
            Six steps. <span className="text-[#938A80]">From first sketch to final piece.</span>
          </h2>
        </AnimatedSection>
      </div>

      <div
        ref={shelfRef}
        onScroll={update}
        className="overflow-x-auto snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-6 -mt-6 pb-16 -mb-16"
        style={{ scrollPaddingLeft: inset, scrollPaddingRight: inset }}
      >
        <RevealGroup as="ol" className="flex gap-4 w-max">
          {/* Leading spacer keeps the first card in the page column. */}
          <li aria-hidden="true" className="shrink-0 -mr-4" style={{ width: inset }} />
          {STEPS.map((s, i) => (
            <li key={s.title} className={`${CARD} pop [--pop:1.02] flex flex-col bg-hulma-ghost text-[#3B3C3C]`}>
              <StepIcon name={s.icon} className={`${ICON} text-hulma-brown`} />
              <p className="mt-6 md:mt-7 text-xs md:text-[13px] font-semibold text-[#938A80] tabular-nums">Step {i + 1}</p>
              <h3 className={`mt-1.5 ${TITLE}`}>{s.title}</h3>
              <p className={BODY}>{s.text}</p>
            </li>
          ))}

          {/* Closing card */}
          <li className={`${CARD} pop [--pop:1.02] flex flex-col bg-[#3B3C3C] text-white`}>
            <StepIcon name="package" className={ICON} />
            <h3 className={`mt-6 md:mt-7 ${TITLE}`}>Want to see it first?</h3>
            <p className={`${BODY} text-white/75`}>For certain projects we can make a sample, so you can approve the finish.</p>
            <div className="mt-auto pt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] md:text-sm">
              <Link to="/contact" className="group inline-flex items-center gap-1 underline-offset-4 decoration-1 hover:underline">
                Contact us
                <Icon name="chevron-right" className="text-[12px] transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
              <Link to="/faqs" className="group inline-flex items-center gap-1 text-white/80 underline-offset-4 decoration-1 hover:underline">
                Read the FAQs
                <Icon name="chevron-right" className="text-[12px] transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </li>
          <li aria-hidden="true" className="shrink-0 -ml-4" style={{ width: inset }} />
        </RevealGroup>
      </div>

      {/* Paging buttons */}
      <div className="max-w-7xl mx-auto px-4 mt-5 flex justify-end gap-2.5">
        {([
          [-1, 'chevron-left', 'Previous steps', atStart],
          [1, 'chevron-right', 'Next steps', atEnd],
        ] as const).map(([dir, icon, label, off]) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            disabled={off}
            onClick={() => page(dir)}
            className="press w-9 h-9 rounded-full grid place-items-center bg-hulma-taupe/30 text-hulma-brown text-base transition duration-300 hover:bg-hulma-brown hover:text-white disabled:opacity-35 disabled:hover:bg-hulma-taupe/30 disabled:hover:text-hulma-brown disabled:cursor-default"
          >
            <Icon name={icon} />
          </button>
        ))}
      </div>
    </section>
  );
}
