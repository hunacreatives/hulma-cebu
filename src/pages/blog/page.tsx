import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { blogs, BLOG_CATEGORIES, type BlogCategory } from '../../mocks/blogs';
import Header from '../home/components/Header';
import Footer from '../home/components/Footer';
import BackToTop from '../../components/feature/BackToTop';
import RevealGroup from '../../components/feature/RevealGroup';
import Icon from '../../components/Icon';
import { useSEO } from '../../utils/seo';

const PER_PAGE = 9;
type Sort = 'date' | 'alpha';

export default function BlogPage() {
  const [isVisible, setIsVisible] = useState(false);
  // A post's category pill links here with that category already picked.
  const linked = (useLocation().state as { category?: string } | null)?.category;
  const [category, setCategory] = useState<'All' | BlogCategory>(
    BLOG_CATEGORIES.includes(linked as BlogCategory) ? (linked as BlogCategory) : 'All',
  );
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<Sort>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const gridTop = useRef<HTMLDivElement>(null);

  useSEO({
    title: 'Insights & Ideas | HULMA',
    description:
      'Thoughts on fiberglass craft, material innovation, and the spaces we help shape. Guides, material comparisons and design ideas from Hulma Cebu.',
    keywords: 'fiberglass blog, fiberglass guide, architectural materials Philippines, fiberglass design ideas, Cebu fiberglass',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'HULMA Insights & Ideas',
      url: 'https://hulmacebu.com/blog',
      description: 'Thoughts on fiberglass craft, material innovation, and the spaces we help shape.',
      publisher: { '@type': 'Organization', name: 'HULMA Cebu', url: 'https://hulmacebu.com' },
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    const t = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    return blogs
      .filter((b) => category === 'All' || b.category === category)
      .filter((b) => {
        const hay = `${b.title} ${b.excerpt} ${b.category} ${b.tags.join(' ')}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      })
      .sort((a, b) => {
        const cmp = sortBy === 'alpha' ? a.title.localeCompare(b.title) : a.date.localeCompare(b.date);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [category, search, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const shown = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  // Any change to what's listed starts again from page 1.
  useEffect(() => {
    setPage(1);
  }, [category, search, sortBy, sortDir]);

  const goTo = (p: number) => {
    setPage(p);
    gridTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSort = (opt: Sort) => {
    if (sortBy === opt) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(opt);
      setSortDir(opt === 'date' ? 'desc' : 'asc');
    }
  };

  const sortLabel = (opt: Sort) =>
    opt === 'date' ? (sortDir === 'desc' ? 'Newest first' : 'Oldest first') : sortDir === 'asc' ? 'A to Z' : 'Z to A';

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header forceDark />

      {/* Same width and side padding as the nav bar so the edges line up */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 pt-28 md:pt-32 pb-16 md:pb-24">
        <div className={`opacity-0-init ${isVisible ? 'animate-fade-up' : ''}`}>
          <h1 className="text-2xl md:text-[28px] font-serif font-black text-hulma-brown leading-none">Insights &amp; Ideas</h1>
          <p className="mt-1.5 text-[11px] md:text-xs text-hulma-brown">
            Thoughts on fiberglass craft, material innovation, and the spaces we help shape.
          </p>

          <div className="mt-8 md:mt-10 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6 pb-2 border-b border-hulma-taupe/30">
            {/* Category pills */}
            <div role="group" aria-label="Filter by category" className="flex flex-wrap items-center gap-1.5">
              {(['All', ...BLOG_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  aria-pressed={category === c}
                  className={`press px-4 md:px-6 py-1.5 text-[11px] rounded-full border transition duration-300 cursor-pointer whitespace-nowrap ${
                    category === c
                      ? 'bg-[#EBEBEB] border-[#EBEBEB] text-[#3D3D3D]'
                      : 'bg-white border-[#D9D9D9] text-[#5E5E5E] hover:border-[#BDBDBD] hover:text-[#3D3D3D]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Search */}
            <label className="relative block w-full md:w-[366px] flex-shrink-0">
              <span className="sr-only">Search the blog</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                className="w-full h-[30px] pl-4 pr-10 rounded-full border border-[#DADADA] bg-[#F7F7F5] text-xs text-[#3D3D3D] placeholder:text-[#B5B5B5] outline-none transition duration-300 hover:border-[#C8C8C8] focus:border-hulma-taupe focus:bg-white [&::-webkit-search-cancel-button]:hidden"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full text-[#7A7A7A] hover:bg-black/5 cursor-pointer transition"
                >
                  <Icon name="x" className="text-sm" />
                </button>
              ) : (
                <Icon name="search" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A7A7A]" />
              )}
            </label>
          </div>

          {/* Sort */}
          <div className="flex items-center justify-end gap-8 pt-3">
            {(['date', 'alpha'] as const).map((opt) => {
              const active = sortBy === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSort(opt)}
                  title={active ? sortLabel(opt) : undefined}
                  className={`inline-flex items-center gap-1 text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'text-[#3D3D3D]' : 'text-[#5E5E5E] hover:text-[#3D3D3D]'
                  }`}
                >
                  {opt === 'date' ? 'Date' : 'Alphabetical'}
                  {active && <Icon name={sortDir === 'asc' ? 'chevron-up' : 'chevron-down'} className="text-sm" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Posts */}
        <div ref={gridTop} className="scroll-mt-28 mt-8 md:mt-10">
          {shown.length > 0 ? (
            <RevealGroup
              key={`${category}|${search}|${sortBy}|${sortDir}|${current}`}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-[13px]"
            >
              {shown.map((b) => (
                <li key={b.id}>
                  <Link
                    to={`/blog/${b.slug}`}
                    className="group pop [--pop:1.025] relative flex flex-col h-full min-h-[300px] rounded-[14px] overflow-hidden bg-[#F3F3F1]"
                  >
                    <div className="relative aspect-[5/2] overflow-hidden bg-hulma-taupe/20">
                      <img src={b.coverImage} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 px-4 pt-3.5 pb-8">
                      <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#D9D9D9] bg-white text-[10px] md:text-[11px] text-[#5E5E5E]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#9A9A9A]" aria-hidden="true" />
                        {b.category}
                      </span>
                      <h2 className="mt-4 text-base md:text-[17px] font-bold text-[#3D3D3D] leading-snug transition-colors duration-300 group-hover:text-hulma-brown">
                        {b.title}
                      </h2>
                      <p className="mt-1 text-[11px] leading-snug tracking-[0.01em] text-[#3D3D3D] line-clamp-3 [transform:translateZ(0)]">
                        {b.excerpt}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </RevealGroup>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <Icon name="search" className="text-4xl text-hulma-taupe" />
              <p className="mt-4 text-sm text-[#3D3D3D]">
                {search ? (
                  <>No posts match &ldquo;{search}&rdquo;.</>
                ) : (
                  <>No {category} posts yet. Check back soon.</>
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                }}
                className="mt-3 text-xs text-hulma-green underline-offset-2 hover:underline hover:text-hulma-orange transition-colors cursor-pointer"
              >
                Show all posts
              </button>
            </div>
          )}
        </div>

        {/* Pages */}
        {totalPages > 1 && (
          <nav aria-label="Blog pages" className="mt-6 pt-9 border-t border-hulma-taupe/30 flex items-center justify-between">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current === 1}
              aria-label="Previous page"
              className="press w-[22px] h-[22px] flex items-center justify-center rounded-full bg-[#9A9A9A] text-white transition hover:bg-[#3D3D3D] disabled:bg-[#D9D9D9] disabled:cursor-default cursor-pointer"
            >
              <Icon name="chevron-left" className="text-sm" strokeWidth={2.25} />
            </button>
            <div className="flex items-center gap-4 md:gap-5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => goTo(n)}
                  aria-current={n === current ? 'page' : undefined}
                  className={`press w-[22px] h-[22px] flex items-center justify-center rounded-full text-sm transition cursor-pointer ${
                    n === current ? 'bg-black text-white' : 'text-[#3D3D3D] hover:bg-[#EBEBEB]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              disabled={current === totalPages}
              aria-label="Next page"
              className="press w-[22px] h-[22px] flex items-center justify-center rounded-full bg-[#9A9A9A] text-white transition hover:bg-[#3D3D3D] disabled:bg-[#D9D9D9] disabled:cursor-default cursor-pointer"
            >
              <Icon name="chevron-right" className="text-sm" strokeWidth={2.25} />
            </button>
          </nav>
        )}
      </main>

      <BackToTop />
      <Footer />
    </div>
  );
}
