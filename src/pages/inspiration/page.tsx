import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSEO } from '../../utils/seo';
import Header from '../home/components/Header';
import Footer from '../home/components/Footer';
import { formatProjectType, useProjects } from '../../lib/cms';
import ProjectCard from '../../components/feature/ProjectCard';
import CtaPill from '../../components/feature/CtaPill';
import BackToTop from '../../components/feature/BackToTop';
import Icon from '../../components/Icon';

export default function InspirationPage() {
  const [isVisible, setIsVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [filterKey, setFilterKey] = useState(0);
  const [sortBy, setSortBy] = useState<'date' | 'alpha'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const sectionRef = useRef<HTMLElement>(null);
  const [searchParams] = useSearchParams();

  const { projects } = useProjects();
  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean))).sort((a, b) => a.localeCompare(b))];

  const handleSort = (opt: 'date' | 'alpha') => {
    if (sortBy === opt) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(opt);
      setSortDir(opt === 'date' ? 'desc' : 'asc');
    }
  };

  const getSortLabel = (opt: 'date' | 'alpha') => {
    if (sortBy !== opt) return opt === 'date' ? 'By Date' : 'Alphabetical';
    if (opt === 'date') return sortDir === 'desc' ? 'Newest First' : 'Oldest First';
    return sortDir === 'asc' ? 'A \u2013 Z' : 'Z \u2013 A';
  };

  // Read ?category= param whenever it changes in the URL
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat && categories.includes(cat)) {
      setActiveCategory(cat);
    } else if (!cat) {
      setActiveCategory('All');
    }
  }, [searchParams]);

  // Every word typed must appear somewhere in the project, in any order, so
  // "travertine pedestal" or "pedestal beast" both find Beast Crew.
  const searchWords = search.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = projects
    .filter((p) => {
      const haystack = [p.name, p.location, p.category, p.projectType, formatProjectType(p.projectType), p.scope, p.description]
        .join(' ')
        .toLowerCase();
      const matchesSearch = searchWords.every((w) => haystack.includes(w));
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'alpha') {
        const cmp = a.name.localeCompare(b.name);
        return sortDir === 'asc' ? cmp : -cmp;
      }
      const cmp = Number(b.year) - Number(a.year);
      return sortDir === 'desc' ? cmp : -cmp;
    });

  useSEO({
    title: 'HULMA - Portfolio',
    description: 'Explore HULMA\'s portfolio of completed fiberglass architectural projects. Discover innovative design solutions for hospitality, residential, and commercial spaces across the Philippines.',
    keywords: 'HULMA projects, fiberglass architecture portfolio, architectural inspiration, completed projects, design gallery',
    canonical: '/inspiration',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'HULMA Project Portfolio',
      description: 'Explore our collection of completed projects and discover the possibilities for your next project',
      url: `${import.meta.env.VITE_SITE_URL || 'https://example.com'}/inspiration`,
    },
  });

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setFilterKey((prev) => prev + 1);
  }, [activeCategory, search]);

  return (
    <div className="min-h-screen flex flex-col bg-hulma-ghost">
      <Header forceDark />

      {/* Same width and side padding as the nav bar so the edges line up */}
      <main ref={sectionRef} className="flex-1 w-full max-w-7xl mx-auto px-4 pt-28 md:pt-32 pb-16 md:pb-24">
        {/* Title + filters */}
        <div className={`opacity-0-init ${isVisible ? 'animate-fade-up' : ''}`}>
          <h1 className="text-2xl md:text-[28px] font-serif font-black text-hulma-brown leading-none mb-5 md:mb-6">
            Projects
          </h1>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6 pb-4 border-b border-hulma-taupe/40">
            {/* Category pills */}
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  aria-pressed={activeCategory === cat}
                  className={`px-4 md:px-5 py-1.5 text-[11px] rounded-full border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-hulma-taupe/40 border-transparent text-hulma-brown'
                      : 'bg-transparent border-hulma-taupe/70 text-hulma-brown/80 hover:border-hulma-brown/50 hover:text-hulma-brown'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative w-full md:w-80 lg:w-96 flex-shrink-0">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                aria-label="Search projects"
                className="w-full pl-4 pr-10 py-2 text-xs bg-white/60 border border-hulma-taupe/70 rounded-full text-hulma-brown placeholder-hulma-brown/40 focus:outline-none focus:border-hulma-brown/50 focus:bg-white transition-colors"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-hulma-brown/50 hover:text-hulma-brown cursor-pointer"
                >
                  <Icon name="x" className="text-sm" />
                </button>
              ) : (
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-hulma-brown/50">
                  <Icon name="search" className="text-sm" />
                </span>
              )}
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-center justify-end gap-6 pt-3 mb-6 md:mb-8">
            {(['date', 'alpha'] as const).map((opt) => {
              const active = sortBy === opt;
              const up = sortDir === 'asc';
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSort(opt)}
                  title={active ? getSortLabel(opt) : undefined}
                  className={`inline-flex items-center gap-1 text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'text-hulma-brown' : 'text-hulma-brown/55 hover:text-hulma-brown'
                  }`}
                >
                  {opt === 'date' ? 'Date' : 'Alphabetical'}
                  {active && <Icon name={up ? 'chevron-up' : 'chevron-down'} className="text-sm" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div key={filterKey} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {filtered.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} isVisible={isVisible} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-12 h-12 flex items-center justify-center text-hulma-brown/25 mb-4">
              <Icon name="search" className="text-4xl" />
            </div>
            <p className="text-sm text-hulma-brown/60">
              No projects found{search ? <> for <strong>&ldquo;{search}&rdquo;</strong></> : null}
            </p>
            <button
              type="button"
              onClick={() => { setSearch(''); setActiveCategory('All'); }}
              className="mt-3 text-xs text-hulma-green underline-offset-2 hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}

        <CtaPill
          title="No project is too big or too small."
          subtitle="Whether it's a single piece or a whole space, we're here to make your idea happen."
          className="mt-14 md:mt-20"
        />
      </main>

      <BackToTop />
      <Footer />
    </div>
  );
}
