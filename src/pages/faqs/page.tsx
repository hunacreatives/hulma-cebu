import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '../../utils/seo';
import { useSiteSettings } from '../../lib/cms';
import Header from '../home/components/Header';
import Footer from '../home/components/Footer';
import AnimatedSection from '../../components/feature/AnimatedSection';
import BackToTop from '../../components/feature/BackToTop';
import Icon from '../../components/Icon';

/**
 * Link to the Fiberglass Care & Maintenance Guide. The guide doesn't exist yet,
 * so the "full care instructions" question stays hidden until this is set.
 */
const CARE_GUIDE_URL = '';

interface Faq {
  q: string;
  a: string;
  /** Optional bullet list shown under the answer. */
  list?: string[];
  link?: { href: string; label: string };
}

interface FaqGroup {
  id: string;
  title: string;
  intro: string;
  items: Faq[];
}

function useFaqGroups(): FaqGroup[] {
  const { email } = useSiteSettings();

  const groups: FaqGroup[] = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      intro: 'Not sure where to begin? Find out what we need from you and how to start your project with Hulma.',
      items: [
        {
          q: 'I only have an idea. Can I still inquire?',
          a: "Yes. You don't need a complete design to start. Send us what you have, and we can discuss the possibilities.",
        },
        {
          q: 'How do I start a project with Hulma?',
          a: "Simply send us your idea, drawings, reference photos, dimensions, quantity, and project location. We'll review the details and get back to you with the next steps.",
        },
        {
          q: 'How can I contact Hulma?',
          a: `You can reach us through our website, social media pages, or email us at ${email || 'hulmacebu@gmail.com'}.`,
        },
      ],
    },
    {
      id: 'custom-orders',
      title: 'Custom Orders',
      intro: 'Have an idea in mind? Learn how we turn sketches, references, and concepts into custom fiberglass pieces.',
      items: [
        {
          q: 'Can you make something based on my own design?',
          a: 'Yes. You can send us a sketch, drawing, 3D model, reference photo, or even just an idea. We can discuss how to turn it into fiberglass.',
        },
        {
          q: 'Can you make something from a photo or reference?',
          a: 'Yes. Reference photos can help us understand the shape, style, size, and finish you are looking for.',
        },
        {
          q: 'Can you make custom sizes and shapes?',
          a: 'Yes. Since our pieces are made to order, we can adjust the size, shape, finish, and other details based on the project.',
        },
        {
          q: 'Do you make one piece only?',
          a: 'Yes. We can make one-off pieces as well as multiple pieces for larger projects.',
        },
        {
          q: 'Can you make prototypes or molds for production?',
          a: 'Yes. We can create molds and prototypes for projects that require multiple pieces or future production.',
        },
      ],
    },
    {
      id: 'fiberglass',
      title: 'Fiberglass',
      intro: "New to fiberglass? Here's a simple guide to what it is, where it can be used, and why we use it.",
      items: [
        {
          q: 'What is Fiberglass?',
          a: 'Fiberglass is a strong, lightweight material made by combining glass fibers with resin. It can be shaped into different forms and finished to achieve different looks.',
        },
        {
          q: 'Why use Fiberglass?',
          a: 'Fiberglass is lightweight, durable, and flexible in terms of shape and finish. It can also be made to look like other materials such as stone, concrete, wood, or metal.',
        },
        {
          q: 'Is Fiberglass strong?',
          a: 'Yes. The strength depends on how the piece is designed, layered, and reinforced. We adjust the construction based on how and where the piece will be used.',
        },
        {
          q: 'Is Fiberglass waterproof?',
          a: 'Fiberglass itself is water-resistant, making it suitable for many indoor and outdoor applications. The overall performance also depends on the design, finish, and installation.',
        },
        {
          q: 'Can Fiberglass be used outdoors?',
          a: 'Yes. Fiberglass can be made for outdoor use, including planters, architectural features, sculptures, and other outdoor pieces. We consider the location and exposure when choosing the appropriate finish and construction.',
        },
        {
          q: 'Is Fiberglass heavy?',
          a: 'Compared with materials such as concrete or solid stone, fiberglass is generally much lighter. This makes it easier to transport, install, and handle.',
        },
      ],
    },
    {
      id: 'finishes-design',
      title: 'Finishes & Design',
      intro: 'From stone-inspired textures to custom colors, explore the different looks and finishes possible with fiberglass.',
      items: [
        {
          q: 'Can fiberglass look like stone or other materials?',
          a: 'Yes. We can create different textures and finishes inspired by materials such as stone, concrete, wood, marble, and terrazzo.',
        },
        {
          q: 'Can I choose the color and finish?',
          a: 'Yes. Color, texture, sheen, and other finishing details can be customized depending on the project.',
        },
        {
          q: 'Can you match an existing design or finish?',
          a: 'We can work toward a specific look or reference. For custom color or texture matching, we recommend providing a physical sample or clear reference.',
        },
        {
          q: 'Will the finished piece look exactly like the reference?',
          a: 'We aim to match the approved design and finish as closely as possible. Since many of our pieces are handmade, slight variations in texture and finish can occur.',
        },
      ],
    },
    {
      id: 'process-lead-time',
      title: 'Process & Lead Time',
      intro: 'See how a project comes together, from the first idea to production and delivery.',
      items: [
        {
          q: 'How does the process work?',
          a: 'It usually starts with your design or idea. We review the requirements, prepare a quotation, finalize the design and details, create the mold, build the fiberglass piece, apply the finish, and prepare it for delivery or installation.',
        },
        {
          q: 'Do you make the molds yourselves?',
          a: 'Yes. Mold making is part of our in-house process for many custom projects.',
        },
        {
          q: 'How long does a project take?',
          a: 'Lead time depends on the size, complexity, quantity, finishing requirements, and our current production schedule. We provide an estimated timeline once we review the project.',
        },
        {
          q: 'Can I see a sample before production?',
          a: 'For certain projects, we can provide a sample or finish sample for approval before proceeding with full production.',
        },
        {
          q: 'Can I make changes after production has started?',
          a: 'No. Once production has started, changes to the approved design or specifications are no longer allowed. We make sure all details are finalized and approved before production begins.',
        },
      ],
    },
    {
      id: 'pricing-quotations',
      title: 'Pricing & Quotations',
      intro: 'Learn what goes into the cost of a custom fiberglass project and how to request a quotation.',
      items: [
        {
          q: 'How much does custom fiberglass cost?',
          a: 'There is no fixed price because every project is different. Pricing depends on the size, shape, quantity, mold requirements, finish, materials, and production time.',
        },
        {
          q: 'How do I get a quotation?',
          a: 'Send us your design or reference, dimensions, quantity, project location, and preferred finish. The more details you provide, the more accurately we can prepare a quotation.',
        },
        {
          q: 'What information do you need from me?',
          a: 'Ideally, we need:',
          list: [
            'Project or company name',
            'Location',
            'Product or design',
            'Dimensions',
            'Quantity',
            'Reference images or drawings',
            'Preferred finish',
            'Target date or deadline',
          ],
        },
        {
          q: 'Is there a minimum order?',
          a: "No, there's no minimum order.",
        },
      ],
    },
    {
      id: 'delivery-installation',
      title: 'Delivery & Installation',
      intro: 'Find out how we prepare, deliver, and install your custom fiberglass pieces.',
      items: [
        {
          q: 'Do you deliver outside Cebu?',
          a: 'Yes. We can arrange delivery to other locations in the Philippines. Shipping costs depend on the size, quantity, destination, and delivery method.',
        },
        {
          q: 'Do you offer installation?',
          a: 'Installation can be discussed depending on the project and location. Some pieces may require site installation or additional preparation.',
        },
        {
          q: 'Can you help with shipping?',
          a: 'Yes. We can coordinate delivery options and include shipping or logistics requirements in the project discussion when applicable.',
        },
        {
          q: 'How should fiberglass pieces be handled during delivery?',
          a: 'Proper handling is important, especially for large or detailed pieces. We provide handling and care instructions as needed.',
        },
      ],
    },
    {
      id: 'care-maintenance',
      title: 'Care & Maintenance',
      intro: 'Simple tips to help keep your Hulma pieces looking good and lasting longer.',
      items: [
        {
          q: 'How do I clean fiberglass?',
          a: 'For regular cleaning, use a soft cloth or sponge with mild soap and water. Avoid harsh chemicals, abrasive materials, or rough scrubbing.',
        },
        {
          q: 'Does fiberglass need regular maintenance?',
          a: 'Basic cleaning and proper care are usually enough. Outdoor pieces may need additional maintenance depending on their exposure to sunlight, rain, and other conditions.',
        },
        {
          q: 'Can fiberglass be repaired?',
          a: 'Yes. Many fiberglass pieces can be repaired or refinished depending on the type and extent of the damage.',
        },
        ...(CARE_GUIDE_URL
          ? [
              {
                q: 'Where can I find the full care instructions?',
                a: 'For more detailed cleaning, care, and maintenance tips, please refer to our Fiberglass Care & Maintenance Guide.',
                link: { href: CARE_GUIDE_URL, label: 'View guide' },
              },
            ]
          : []),
      ],
    },
  ];
  return groups;
}

const faqText = (f: Faq) => [f.a, ...(f.list ?? [])].join(' ');

function FaqItem({ faq, open, onToggle }: { faq: Faq; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <li className="rounded-[20px] bg-[#F2F2F0] transition-colors duration-500 hover:bg-[#EDEDEA]">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-a`}
          className="w-full flex items-center justify-between gap-6 px-5 md:px-6 py-4 md:py-5 text-left cursor-pointer"
        >
          <span className="text-[13px] md:text-sm font-bold text-[#3D3D3D] leading-snug">{faq.q}</span>
          <Icon
            name="chevron-up"
            strokeWidth={1.25}
            className={`text-xl text-[#3D3D3D] transition-transform duration-500 ${open ? '' : 'rotate-180'}`}
          />
        </button>
      </h3>
      {/* Height animates through grid rows, so long answers open as smoothly as short ones. */}
      <div
        id={`${id}-a`}
        role="region"
        className={`grid transition-[grid-template-rows,opacity] duration-500 ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden" inert={!open}>
          {/* Own layer = grayscale smoothing on Windows, which keeps small 12px letters round
              instead of snapping their tops flat to the pixel grid. */}
          <div className="px-5 md:px-6 pb-5 md:pb-6 pr-10 md:pr-12 text-xs leading-snug tracking-[0.01em] text-[#3D3D3D] [transform:translateZ(0)]">
            <p>{faq.a}</p>
            {faq.list && (
              <ul className="mt-0.5 pl-5 list-disc">
                {faq.list.map((li) => (
                  <li key={li}>{li}</li>
                ))}
              </ul>
            )}
            {faq.link && (
              <a
                href={faq.link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link mt-3 inline-flex items-center gap-1.5 font-medium text-hulma-green hover:text-hulma-orange transition-colors"
              >
                {faq.link.label}
                <Icon name="arrow-right" className="text-sm transition-transform duration-500 group-hover/link:translate-x-1" />
              </a>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

export default function FaqsPage() {
  const groups = useFaqGroups();
  const [topic, setTopic] = useState<string>('all');
  const [query, setQuery] = useState('');
  // Questions start closed. While searching, matches start open instead (the match
  // is often in the answer), so each mode keeps its own set of toggled questions.
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const [closedInSearch, setClosedInSearch] = useState<Set<string>>(() => new Set());
  const searching = query.trim() !== '';
  const isOpen = (key: string) => (searching ? !closedInSearch.has(key) : opened.has(key));
  const [isVisible, setIsVisible] = useState(false);

  useSEO({
    title: 'FAQs | HULMA',
    description:
      'Answers to common questions about custom fiberglass from Hulma: getting started, custom orders, finishes, process and lead time, pricing, delivery and care.',
    keywords: 'fiberglass FAQ, custom fiberglass Cebu, fiberglass quotation, fiberglass lead time, fiberglass delivery Philippines, fiberglass care',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: groups.flatMap((g) =>
        g.items.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: faqText(f) },
        })),
      ),
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    const t = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return groups
      .filter((g) => topic === 'all' || g.id === topic)
      .map((g) => ({
        ...g,
        items: g.items
          .map((f, i) => ({ f, key: `${g.id}-${i}` }))
          .filter(({ f }) => {
            const hay = `${f.q} ${faqText(f)}`.toLowerCase();
            return words.every((w) => hay.includes(w));
          }),
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, topic, query]);

  const toggle = (key: string) =>
    (searching ? setClosedInSearch : setOpened)((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const reveal = (delay: number) => ({
    className: `opacity-0-init ${isVisible ? 'animate-fade-up' : ''}`,
    style: { animationDelay: `${delay}ms` },
  });

  const pill = (active: boolean) =>
    `press px-4 md:px-6 py-1.5 md:py-2 rounded-full border text-[10px] md:text-[11px] whitespace-nowrap cursor-pointer transition duration-300 ${
      active
        ? 'bg-[#EBEBEB] border-[#EBEBEB] text-[#3D3D3D]'
        : 'bg-white border-[#D9D9D9] text-[#5E5E5E] hover:border-[#BDBDBD] hover:text-[#3D3D3D]'
    }`;

  return (
    <div className="bg-white min-h-screen">
      <Header forceDark />

      {/* Heading, topics and search */}
      <section className="max-w-7xl mx-auto px-4 pt-32 md:pt-36 pb-8 md:pb-11 text-center">
        <div {...reveal(0)}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[10px] md:text-[11px] tracking-wide">
            FAQ
          </span>
        </div>
        <h1
          className={`mt-4 text-[32px] sm:text-4xl md:text-[46px] font-serif font-black text-hulma-brown leading-tight ${reveal(80).className}`}
          style={reveal(80).style}
        >
          Questions, Answered
        </h1>

        <div
          role="group"
          aria-label="Filter by topic"
          className={`mt-5 md:mt-6 mx-auto max-w-[720px] flex flex-wrap justify-center gap-1.5 ${reveal(160).className}`}
          style={reveal(160).style}
        >
          <button type="button" aria-pressed={topic === 'all'} onClick={() => setTopic('all')} className={pill(topic === 'all')}>
            All
          </button>
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={topic === g.id}
              onClick={() => setTopic(topic === g.id ? 'all' : g.id)}
              className={pill(topic === g.id)}
            >
              {g.title}
            </button>
          ))}
        </div>

        <div className={`mt-6 md:mt-8 mx-auto max-w-[366px] ${reveal(240).className}`} style={reveal(240).style}>
          <label className="relative block">
            <span className="sr-only">Search the FAQs</span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setClosedInSearch(new Set());
              }}
              placeholder="Search"
              className="w-full h-9 pl-4 pr-10 rounded-full border border-[#DADADA] bg-[#F7F7F5] text-xs text-[#3D3D3D] placeholder:text-[#B5B5B5] outline-none transition duration-300 hover:border-[#C8C8C8] focus:border-hulma-taupe focus:bg-white [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full text-[#7A7A7A] hover:bg-black/5 cursor-pointer transition"
              >
                <Icon name="x" className="text-sm" />
              </button>
            ) : (
              <Icon name="search" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A7A7A]" />
            )}
          </label>
        </div>
      </section>

      {/* Topic cards */}
      <div className="max-w-7xl mx-auto px-4 space-y-4 md:space-y-[26px]">
        {shown.map((g) => (
          <AnimatedSection key={g.id} direction="up" threshold={0.05}>
            <section
              id={g.id}
              aria-labelledby={`${g.id}-title`}
              className="scroll-mt-28 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] gap-5 md:gap-8 lg:gap-[31px] rounded-[28px] border border-[#E5E5E5] bg-white px-4 py-5 md:pl-[46px] md:pr-12 md:py-12"
            >
              <div className="px-1 md:px-0 md:pt-4">
                <h2 id={`${g.id}-title`} className="text-lg md:text-[22px] font-sans font-bold text-hulma-brown leading-tight">
                  {g.title}
                </h2>
                <p className="mt-1.5 text-xs leading-snug tracking-[0.01em] text-hulma-brown/80 md:max-w-[315px] [transform:translateZ(0)]">{g.intro}</p>
              </div>
              <ul className="space-y-3 md:space-y-4">
                {g.items.map(({ f, key }) => (
                  <FaqItem key={key} faq={f} open={isOpen(key)} onToggle={() => toggle(key)} />
                ))}
              </ul>
            </section>
          </AnimatedSection>
        ))}

        {shown.length === 0 && (
          <div className="rounded-[28px] border border-[#E5E5E5] px-6 py-16 text-center">
            <Icon name="search" className="text-3xl text-hulma-taupe" />
            <p className="mt-3 text-sm text-[#3D3D3D]">No questions match &ldquo;{query}&rdquo;.</p>
            <p className="mt-1 text-xs text-[#7A7A7A]">
              Try another word, or{' '}
              <Link to="/contact" className="underline underline-offset-2 hover:text-hulma-orange transition-colors">
                ask us directly
              </Link>
              .
            </p>
          </div>
        )}
      </div>

      {/* Still need help */}
      <AnimatedSection direction="up" threshold={0.3}>
        <div className="max-w-7xl mx-auto px-4 pt-16 md:pt-16 pb-20 md:pb-24 flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
          <h2 className="text-xl md:text-[26px] font-semibold text-[#3D3D3D]">Still Need Help?</h2>
          <Link
            to="/contact"
            className="group press inline-flex items-center gap-1.5 px-7 py-2.5 rounded-full bg-[#3B3C3C] text-white text-xs md:text-[13px] hover:bg-hulma-brown transition duration-300"
          >
            Contact Us
          </Link>
        </div>
      </AnimatedSection>

      <Footer />
      <BackToTop />
    </div>
  );
}
