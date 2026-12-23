import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { ElementType, ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { blogs, type Blog, type BlogBlock } from '../../../mocks/blogs';
import Header from '../../home/components/Header';
import Footer from '../../home/components/Footer';
import BackToTop from '../../../components/feature/BackToTop';
import RevealGroup from '../../../components/feature/RevealGroup';
import Icon, { type IconName } from '../../../components/Icon';
import { useSEO } from '../../../utils/seo';

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Corner radius of the photo once it has settled into the left half (desktop). */
const PANEL_RADIUS = 64;

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** **bold** and *italic* inside a line of copy. */
function renderInline(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Older posts only have intro + sections; turn them into the same blocks. */
function bodyOf(blog: Blog): BlogBlock[] {
  if (blog.content.body?.length) return blog.content.body;
  return [
    { type: 'p', text: blog.content.intro },
    ...blog.content.sections.flatMap((s): BlogBlock[] => [
      { type: 'h2', text: s.heading },
      ...s.paragraphs.map((text): BlogBlock => ({ type: 'p', text })),
    ]),
  ];
}

/** Adds .is-in once the element has scrolled into view (CSS does the rest). */
function Reveal({
  as: Tag = 'div',
  className = '',
  children,
  ...rest
}: { as?: ElementType; className?: string; children?: ReactNode } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`${className} ${inView ? 'is-in' : ''}`} {...rest}>
      {children}
    </Tag>
  );
}

/** A headline whose words rise out of a mask, one after another. */
function RiseWords({ text }: { text: string }) {
  // A one- or two-letter word (A, I, of) travels with the next word, so it
  // never dangles at the end of a line.
  const words = text.split(' ').reduce<string[]>((acc, w) => {
    const prev = acc[acc.length - 1];
    if (prev !== undefined && prev.replace(/[^\p{L}]/gu, '').length <= 2 && !/[?.!:]$/.test(prev)) acc[acc.length - 1] = `${prev}\u00a0${w}`;
    else acc.push(w);
    return acc;
  }, []);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="rise-word">
            <span style={{ '--i': i } as React.CSSProperties}>{w}</span>
          </span>{' '}
        </Fragment>
      ))}
    </>
  );
}

/** Words light up one by one as the line moves up the screen. */
function ScrollWords({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>('[data-w]'));
    if (reducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const t = clamp((vh * 0.88 - el.getBoundingClientRect().top) / (vh * 0.38));
      words.forEach((w, i) => {
        w.style.opacity = String(0.18 + 0.82 * clamp(t * words.length - i));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [text]);
  return (
    <span ref={ref}>
      {text.split(' ').map((w, i) => (
        <Fragment key={i}>
          <span data-w className="transition-opacity duration-300">{w}</span>{' '}
        </Fragment>
      ))}
    </span>
  );
}

const BODY_TEXT =
  'text-[13px] lg:text-xs leading-[1.5] lg:leading-snug tracking-[0.01em] text-[#3D3D3D]';

function Block({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case 'p':
      return (
        <Reveal as="p" className={`fade-in mt-4 first:mt-0 ${BODY_TEXT}`}>
          {renderInline(block.text)}
        </Reveal>
      );
    case 'h2':
      return (
        <Reveal
          as="h2"
          id={slugify(block.text)}
          data-section={block.text}
          className="mt-12 lg:mt-14 mb-2 text-lg lg:text-[19px] font-bold leading-tight text-[#3D3D3D] scroll-mt-28"
        >
          <RiseWords text={block.text} />
        </Reveal>
      );
    case 'statement':
      return (
        <div className="mt-7 mb-7">
          {block.lead && <Reveal as="p" className={`fade-in ${BODY_TEXT}`}>{block.lead}</Reveal>}
          <p className="mt-1 text-lg lg:text-[19px] font-bold leading-tight text-[#3D3D3D]">
            <ScrollWords text={block.text} />
          </p>
        </div>
      );
    case 'list':
      if (block.ordered) {
        return (
          <div className="mt-5">
            {block.intro && <Reveal as="p" className={`fade-in ${BODY_TEXT}`}>{block.intro}</Reveal>}
            <RevealGroup as="ol" className="mt-3 space-y-2">
              {block.items.map((item, i) => (
                <li key={item} className={`flex items-start gap-3 ${BODY_TEXT} lg:text-left`}>
                  <span className="shrink-0 mt-[-1px] w-5 h-5 flex items-center justify-center rounded-full bg-hulma-brown text-white text-[10px] font-semibold">
                    {i + 1}
                  </span>
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </RevealGroup>
          </div>
        );
      }
      return (
        <Reveal className={`fade-in mt-4 ${BODY_TEXT}`}>
          {block.intro && <p>{block.intro}</p>}
          <ul className="mt-1 pl-[18px] list-disc marker:text-hulma-taupe lg:text-left space-y-0.5">
            {block.items.map((item) => (
              <li key={item} className="pl-0.5">{renderInline(item)}</li>
            ))}
          </ul>
        </Reveal>
      );
    case 'takeaways':
      return (
        <Reveal as="aside" aria-label={block.title ?? 'In short'} className="fade-in mb-8 rounded-[20px] border border-[#E5E5E5] px-5 py-5 lg:px-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-hulma-brown">{block.title ?? 'In short'}</p>
          <RevealGroup className="mt-3 space-y-2.5">
            {block.items.map((item) => (
              <li key={item} className={`flex items-start gap-2.5 ${BODY_TEXT} lg:text-left`}>
                <span className="shrink-0 mt-[1px] w-4 h-4 flex items-center justify-center rounded-full bg-hulma-taupe/30 text-hulma-brown">
                  <Icon name="check" className="text-[10px]" strokeWidth={2.5} />
                </span>
                <span>{renderInline(item)}</span>
              </li>
            ))}
          </RevealGroup>
        </Reveal>
      );
    case 'stats':
      return (
        <div className="mt-6 mb-6">
          <RevealGroup
            className={`grid gap-x-4 gap-y-5 border-y border-[#E5E5E5] py-5 ${block.items.length > 2 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'}`}
          >
            {block.items.map((st) => (
              <li key={st.label}>
                <p className="font-serif font-black text-[26px] lg:text-[28px] leading-none text-hulma-brown">{st.value}</p>
                <p className="mt-1.5 text-[11px] leading-snug tracking-[0.01em] text-[#5E5E5E]">{st.label}</p>
              </li>
            ))}
          </RevealGroup>
          {block.note && <p className="mt-2 text-[10px] italic text-[#7A7A7A]">{block.note}</p>}
        </div>
      );
    case 'cards':
      return (
        <RevealGroup className="mt-5 mb-5 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {block.items.map((c) => (
            <li key={c.title} className="group glow flex items-start gap-3 rounded-[16px] bg-[#F3F3F1] p-4">
              <span className="shrink-0 w-9 h-9 flex items-center justify-center rounded-[12px] bg-white text-hulma-brown text-[17px] transition-colors duration-500 group-hover:bg-hulma-brown group-hover:text-white">
                <Icon name={c.icon} />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-bold leading-tight text-[#3D3D3D]">{c.title}</span>
                <span className="mt-1 block text-xs leading-snug tracking-[0.01em] text-[#3D3D3D]">{c.text}</span>
              </span>
            </li>
          ))}
        </RevealGroup>
      );
    case 'gallery':
      return (
        <figure className="mt-7 mb-2">
          <div className="flex gap-1.5 lg:gap-2">
            {block.images.map((img, i) => (
              <Reveal
                key={img.src}
                className="pop [--pop:1.05] relative rounded-[12px] lg:rounded-[14px]"
                style={{ flex: `${img.w / img.h} 1 0%`, aspectRatio: `${img.w} / ${img.h}`, '--i': i } as React.CSSProperties}
              >
                {/* The frame itself grows on hover (.pop); the inner layer does the reveal. */}
                <div className="wipe-in absolute inset-0 overflow-hidden rounded-[inherit] bg-hulma-taupe/20 [transform:translateZ(0)]">
                  <img src={img.src} alt={img.alt} loading="lazy" className="wipe-img w-full h-full object-cover" />
                </div>
              </Reveal>
            ))}
          </div>
          {block.caption && (
            <figcaption className="mt-2 text-[10px] lg:text-[10px] italic leading-snug text-[#7A7A7A]">{block.caption}</figcaption>
          )}
        </figure>
      );
    case 'divider':
      return <hr className="mt-8 border-0 border-t border-[#E5E5E5]" />;
  }
}

const SHARE: { icon: IconName; label: string; href: (url: string, title: string) => string }[] = [
  { icon: 'x-brand', label: 'Share on X', href: (u, t) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(t)}&url=${encodeURIComponent(u)}` },
  { icon: 'facebook', label: 'Share on Facebook', href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
  { icon: 'linkedin', label: 'Share on LinkedIn', href: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}` },
];

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const blog = blogs.find((b) => b.slug === slug);

  const stageRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const [showDots, setShowDots] = useState(false);
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  const body = useMemo(() => (blog ? bodyOf(blog) : []), [blog]);
  const sections = useMemo(
    () => ['Introduction', ...body.filter((b) => b.type === 'h2').map((b) => (b as { text: string }).text), blog?.content.conclusionTitle ?? 'Conclusion'],
    [body, blog],
  );

  // Same category first, then the most recent of the rest.
  const related = useMemo(() => {
    if (!blog) return [];
    const others = blogs.filter((b) => b.id !== blog.id).sort((a, b) => b.date.localeCompare(a.date));
    return [...others.filter((b) => b.category === blog.category), ...others.filter((b) => b.category !== blog.category)].slice(0, 3);
  }, [blog]);

  useSEO({
    title: blog ? `${blog.title} | HULMA Insights` : 'Insights & Ideas | HULMA',
    description: blog?.excerpt ?? '',
    keywords: blog?.tags.join(', ') ?? '',
    ogImage: blog?.coverImage,
    schema: blog
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: blog.title,
          description: blog.excerpt,
          image: `https://hulmacebu.com${blog.coverImage}`,
          datePublished: blog.date,
          author: { '@type': 'Organization', name: blog.author },
          publisher: { '@type': 'Organization', name: 'HULMA Cebu', url: 'https://hulmacebu.com' },
          mainEntityOfPage: `https://hulmacebu.com/blog/${blog.slug}`,
        }
      : undefined,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  /*
   * Scroll choreography (one listener, rAF-throttled):
   * - Desktop: the full-screen photo pulls back into the left half while the
   *   article panel rises over the right half, then stays pinned while you read.
   * - Phone/tablet: the article sheet slides up over the photo, which eases back.
   * - The section dots follow the heading you are reading.
   */
  useEffect(() => {
    const stage = stageRef.current;
    const panel = panelRef.current;
    const photo = photoRef.current;
    const article = articleRef.current;
    if (!stage || !panel || !photo || !article) return;
    const wide = window.matchMedia('(min-width: 1024px)');
    let raf = 0;
    let lastActive = -1;
    let lastDots: boolean | null = null;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const s = -stage.getBoundingClientRect().top;
      const p = clamp(s / vh);
      if (cueRef.current) cueRef.current.style.opacity = String(clamp(1 - p * 4));

      if (wide.matches) {
        // The panel covers the right half by p = 1; only then does the photo
        // become the left half, and its corners round in over the next stretch.
        const r = (PANEL_RADIUS * easeInOut(clamp((s / vh - 1) / 0.2))).toFixed(1);
        panel.style.clipPath = p < 1 ? '' : `inset(0 50% 0 0 round 0 ${r}px ${r}px 0)`;
        photo.style.transform = `scale(${(1.05 - 0.05 * easeInOut(p)).toFixed(4)})`;
        photo.style.opacity = '';
      } else {
        panel.style.clipPath = '';
        photo.style.transform = `scale(${(1 + 0.08 * p).toFixed(4)})`;
        photo.style.opacity = String(1 - 0.25 * p);
      }

      const a = article.getBoundingClientRect();
      const dots = wide.matches && a.top < vh * 0.25 && a.bottom > vh * 0.7;
      if (dots !== lastDots) {
        lastDots = dots;
        setShowDots(dots);
      }
      const marks = Array.from(article.querySelectorAll<HTMLElement>('[data-section]'));
      let idx = 0;
      marks.forEach((m, i) => {
        if (m.getBoundingClientRect().top < vh * 0.45) idx = i;
      });
      if (idx !== lastActive) {
        lastActive = idx;
        setActive(idx);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    wide.addEventListener('change', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      wide.removeEventListener('change', onScroll);
    };
  }, [slug]);

  if (!blog) return <Navigate to="/blog" replace />;

  const url = typeof window !== 'undefined' ? window.location.href : `https://hulmacebu.com/blog/${blog.slug}`;
  const conclusionTitle = blog.content.conclusionTitle ?? 'Conclusion';
  const conclusion = blog.content.conclusion.split(/\n\s*\n/).filter(Boolean);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  const goToSection = (i: number) => {
    const marks = articleRef.current?.querySelectorAll<HTMLElement>('[data-section]');
    const el = marks?.[i];
    if (!el) return;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - window.innerHeight * 0.2, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white">
      <Header forceDark />

      <main>
        <section key={blog.slug} ref={stageRef} className="relative">
          {/* The photo: opens from the middle on arrival, then pins. */}
          <div className="sticky top-0 h-[100svh] overflow-hidden" aria-hidden="true">
            <div ref={panelRef} className="absolute inset-0 will-change-[clip-path]">
              <div className="hero-open absolute inset-0 overflow-hidden bg-hulma-taupe/20">
                <div ref={photoRef} className="absolute inset-0 origin-top">
                  <img src={blog.coverImage} alt="" className="hero-settle w-full h-full object-cover object-[30%_50%] lg:object-center" />
                </div>
              </div>
            </div>
            <div ref={cueRef} className="hidden lg:block absolute bottom-8 left-1/2 -translate-x-1/2">
              <div className="hero-cue-in flex flex-col items-center gap-2 text-white/90 text-[10px] tracking-[0.2em] uppercase [text-shadow:0_1px_8px_rgba(0,0,0,0.3)]">
                Scroll to read
                <span className="relative block w-px h-9 overflow-hidden bg-white/30">
                  <span className="cue-line absolute inset-x-0 top-0 h-1/2 bg-white" />
                </span>
              </div>
            </div>
          </div>

          <div className="relative -mt-[100svh]">
            <div className="h-[84svh] lg:h-[100svh]" />

            <article
              ref={articleRef}
              className="relative z-10 bg-white rounded-t-[32px] lg:rounded-none lg:ml-[50%] px-6 pt-8 pb-16 lg:pt-[clamp(88px,13vh,132px)] lg:pb-28 lg:pl-[clamp(32px,3.2vw,56px)] lg:pr-[calc(max(0px,(100vw-1280px)/2)+40px)] shadow-[0_-24px_48px_-24px_rgba(0,0,0,0.25)] lg:shadow-none"
            >
              <div className="max-w-[560px] mx-auto lg:mx-0">
                <Reveal as="nav" aria-label="Breadcrumb" className="fade-in text-[10px] lg:text-[11px] text-[#9A9A9A]">
                  <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                    <li><Link to="/" className="hover:text-hulma-brown transition-colors">Home</Link></li>
                    <li aria-hidden="true">/</li>
                    <li><Link to="/blog" className="hover:text-hulma-brown transition-colors">Blog</Link></li>
                    <li aria-hidden="true">/</li>
                    <li className="text-[#3D3D3D]" aria-current="page">{blog.title}</li>
                  </ol>
                </Reveal>

                <Reveal className="fade-in mt-5 lg:mt-6" style={{ transitionDelay: '80ms' }}>
                  <Link
                    to="/blog"
                    state={{ category: blog.category }}
                    className="press inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#D9D9D9] bg-white text-[10px] md:text-[11px] text-[#5E5E5E] transition-colors hover:border-hulma-taupe hover:text-hulma-brown"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9A9A9A]" aria-hidden="true" />
                    {blog.category}
                  </Link>
                </Reveal>

                <Reveal
                  as="h1"
                  data-section="Introduction"
                  className="mt-4 lg:mt-5 font-serif font-black text-[26px] lg:text-[clamp(28px,2.35vw,34px)] leading-[1.08] text-hulma-brown [text-wrap:balance] scroll-mt-28"
                >
                  <RiseWords text={blog.title} />
                </Reveal>

                <Reveal
                  as="dl"
                  className="fade-in mt-4 lg:mt-5 flex flex-wrap items-center gap-x-8 lg:gap-x-10 gap-y-2 text-[10px] lg:text-[11px] text-[#3D3D3D]"
                  style={{ transitionDelay: '200ms' }}
                >
                  <div className="flex items-center gap-1.5">
                    <dt><Icon name="user" className="text-[13px]" /><span className="sr-only">Author</span></dt>
                    <dd>{blog.author}</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt><Icon name="calendar" className="text-[13px]" /><span className="sr-only">Published</span></dt>
                    <dd><time dateTime={blog.date}>{formatDate(blog.date)}</time></dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt><Icon name="clock" className="text-[13px]" /><span className="sr-only">Reading time</span></dt>
                    <dd>{blog.readTime}</dd>
                  </div>
                </Reveal>

                <div className="mt-10 lg:mt-12 [transform:translateZ(0)]">
                  {body.map((block, i) => (
                    <Block key={i} block={block} />
                  ))}

                  <Reveal
                    as="section"
                    data-section={conclusionTitle}
                    className="fade-in mt-12 rounded-[24px] bg-[#F3F3F1] px-6 py-6 lg:px-6 lg:py-7 scroll-mt-28"
                  >
                    <h2 className="text-lg lg:text-[19px] font-bold leading-tight text-[#3D3D3D]">{conclusionTitle}</h2>
                    {conclusion.map((para, i) => (
                      <p key={i} className={`mt-3 first-of-type:mt-2 ${BODY_TEXT}`}>{renderInline(para)}</p>
                    ))}
                    <Link
                      to="/contact"
                      className="group/cta press mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#3B3C3C] px-4 py-2 text-[11px] text-white transition-colors duration-300 hover:bg-hulma-brown"
                    >
                      Talk to Us
                      <Icon name="arrow-right" className="text-xs transition-transform duration-500 group-hover/cta:translate-x-0.5" />
                    </Link>
                  </Reveal>

                  {blog.sources?.length ? (
                    <Reveal as="section" aria-labelledby="sources" className="fade-in mt-10">
                      <h2 id="sources" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-hulma-brown">Sources</h2>
                      <ol className="mt-3 space-y-2 list-decimal pl-[18px] marker:text-[#7A7A7A] text-[11px] leading-snug text-[#5E5E5E]">
                        {blog.sources.map((s) => (
                          <li key={s.url} className="pl-0.5">
                            <a
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-[#CFCFCF] underline-offset-2 transition-colors duration-300 hover:text-hulma-brown hover:decoration-hulma-brown"
                            >
                              {s.title}
                            </a>
                            <span className="text-[#7A7A7A]">, {s.publisher}</span>
                          </li>
                        ))}
                      </ol>
                    </Reveal>
                  ) : null}
                </div>

                <Reveal className="fade-in mt-10 py-3.5 border-y border-[#E5E5E5] flex items-center justify-between gap-4">
                  <span className="text-xs text-[#3D3D3D]">Share This Article:</span>
                  <div className="flex items-center gap-2 lg:gap-1.5">
                    {SHARE.map((s) => (
                      <a
                        key={s.icon}
                        href={s.href(url, blog.title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        className="press w-8 h-8 lg:w-7 lg:h-7 flex items-center justify-center rounded-full bg-[#F3F3F1] text-[#3D3D3D] text-[13px] lg:text-xs transition-colors duration-300 hover:bg-hulma-brown hover:text-white"
                      >
                        <Icon name={s.icon} />
                      </a>
                    ))}
                    <button
                      type="button"
                      onClick={copyLink}
                      aria-label={copied ? 'Link copied' : 'Copy link'}
                      className="press relative w-8 h-8 lg:w-7 lg:h-7 flex items-center justify-center rounded-full bg-[#F3F3F1] text-[#3D3D3D] text-[13px] lg:text-xs transition-colors duration-300 hover:bg-hulma-brown hover:text-white cursor-pointer"
                    >
                      <Icon name={copied ? 'check' : 'link'} />
                      <span
                        role="status"
                        className={`pointer-events-none absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-full bg-[#3B3C3C] px-2.5 py-1 text-[10px] text-white transition-all duration-300 ${
                          copied ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'
                        }`}
                      >
                        {copied ? 'Link copied' : ''}
                      </span>
                    </button>
                  </div>
                </Reveal>
              </div>
            </article>
          </div>
        </section>

        {/* Section dots (desktop): where you are in the article; click to jump. */}
        <nav
          aria-label="Article sections"
          className={`hidden lg:flex fixed z-20 top-1/2 -translate-y-1/2 right-[calc(max(0px,(100vw-1280px)/2)+12px)] flex-col items-end gap-3 transition-opacity duration-500 ${
            showDots ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {sections.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => goToSection(i)}
              aria-label={label}
              aria-current={active === i ? 'true' : undefined}
              tabIndex={showDots ? 0 : -1}
              className="group/dot flex items-center gap-2.5 py-0.5 cursor-pointer"
            >
              <span className="text-[10px] text-[#3D3D3D] whitespace-nowrap opacity-0 translate-x-1 transition-all duration-300 group-hover/dot:opacity-100 group-hover/dot:translate-x-0 group-focus-visible/dot:opacity-100">
                {label}
              </span>
              <span
                className={`block rounded-full transition-all duration-500 ${
                  active === i ? 'w-1.5 h-4 bg-hulma-brown' : 'w-1.5 h-1.5 bg-[#C8C8C8] group-hover/dot:bg-[#9A9A9A]'
                }`}
              />
            </button>
          ))}
        </nav>

      </main>

      {/* Related articles: square-cornered grey band that runs under the footer's rounded top. */}
        {related.length > 0 && (
          <div className="bg-[#F3F3F1]">
            <section className="max-w-7xl mx-auto px-4 md:px-10 pt-14 md:pt-20 pb-16 md:pb-24">
              <Reveal as="h2" className="font-serif font-black text-2xl md:text-[30px] leading-tight text-hulma-brown">
                <RiseWords text="Related Articles" />
              </Reveal>
              <RevealGroup className="mt-6 md:mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-[13px]">
                {related.map((b) => (
                  <li key={b.id}>
                    <Link
                      to={`/blog/${b.slug}`}
                      className="group pop [--pop:1.025] relative flex flex-col h-full rounded-[14px] overflow-hidden bg-white"
                    >
                      <div className="relative aspect-[5/2] overflow-hidden bg-hulma-taupe/20">
                        <img src={b.coverImage} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex flex-col px-4 pt-3.5 pb-5">
                        <span className="self-start inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#D9D9D9] bg-white text-[10px] md:text-[11px] text-[#5E5E5E]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#9A9A9A]" aria-hidden="true" />
                          {b.category}
                        </span>
                        <h3 className="mt-4 text-base md:text-[17px] font-bold text-[#3D3D3D] leading-snug transition-colors duration-300 group-hover:text-hulma-brown">
                          {b.title}
                        </h3>
                        <p className="mt-1 text-[11px] leading-snug tracking-[0.01em] text-[#3D3D3D] line-clamp-2 [transform:translateZ(0)]">
                          {b.excerpt}
                        </p>
                        <span className="mt-auto pt-4 inline-flex items-center gap-1 text-[11px] text-[#3D3D3D] transition-colors duration-300 group-hover:text-hulma-brown">
                          Read More
                          <Icon name="arrow-right" className="text-xs transition-transform duration-500 group-hover:translate-x-1" />
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </RevealGroup>
            </section>
            <Footer />
          </div>
        )}
      {related.length === 0 && <Footer />}
      <BackToTop />
    </div>
  );
}
