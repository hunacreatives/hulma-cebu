import { Link, useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useSEO } from '../../utils/seo';
import { useProjects, formatProjectType } from '../../lib/cms';
import { supabase } from '../../lib/supabase';
import Header from '../home/components/Header';
import Footer from '../home/components/Footer';
import ProjectGallery from './components/ProjectGallery';
import HighlightIcon from './components/HighlightIcon';
import ProjectCard from '../../components/feature/ProjectCard';
import CtaPill from '../../components/feature/CtaPill';
import BackToTop from '../../components/feature/BackToTop';
import Icon, { type IconName } from '../../components/Icon';
import { HIGHLIGHT_ICONS } from '../../mocks/projectHighlights';

const CARD = 'bg-white rounded-3xl p-6 md:p-7 shadow-[0_8px_32px_rgba(118,108,98,0.08)]';

// Highlights come from the admin, so only show icons we know how to draw.
const KNOWN_ICONS = new Set<string>(HIGHLIGHT_ICONS.map((i) => i.icon));
const iconFor = (name: string): IconName => (KNOWN_ICONS.has(name) ? (name as IconName) : 'sparkles');

export default function ProjectDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);
  const [moreProjectsPage, setMoreProjectsPage] = useState(0);

  const { projects, ready } = useProjects();
  const project = projects.find((p) => p.slug === slug);
  const here = projects.findIndex((p) => p.slug === slug);
  const otherProjects = here < 0
    ? projects
    : [...projects.slice(here + 1), ...projects.slice(0, here)];

  const ITEMS_PER_PAGE = 3;
  const totalPages = Math.ceil(otherProjects.length / ITEMS_PER_PAGE);
  const visibleProjects = otherProjects.slice(
    moreProjectsPage * ITEMS_PER_PAGE,
    (moreProjectsPage + 1) * ITEMS_PER_PAGE
  );

  useSEO({
    title: project
      ? project.seoTitle || `${project.name} - ${project.location} | HULMA Project Portfolio`
      : 'Project Not Found | HULMA',
    description: project
      ? project.seoDescription || `${project.description} Discover how HULMA's premium fiberglass materials transformed this ${project.category} project in ${project.location}.`
      : 'Project not found',
    keywords: project
      ? `${project.name}, HULMA project, ${project.category}, ${project.location}, fiberglass architecture`
      : '',
    canonical: `/project/${slug}`,
    schema: project
      ? {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.name,
          description: project.description,
          image: project.image,
          creator: {
            '@type': 'Organization',
            name: 'HULMA',
          },
          dateCreated: project.year,
          locationCreated: {
            '@type': 'Place',
            name: project.location,
          },
        }
      : undefined,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsVisible(false);
    setMoreProjectsPage(0);
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, [slug]);

  // A project whose web address was changed: send old links to the new one.
  const [rename, setRename] = useState<{ from: string; to: string | null } | null>(null);
  const renamedTo = rename && rename.from === slug ? rename.to : undefined;
  useEffect(() => {
    if (!ready || project || !slug) return;
    supabase
      .from('site_projects')
      .select('slug')
      .contains('old_slugs', [slug])
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setRename({ from: slug, to: data?.slug ?? null }));
  }, [ready, project, slug]);
  useEffect(() => {
    if (renamedTo) navigate(`/project/${renamedTo}`, { replace: true });
  }, [renamedTo, navigate]);

  if (!project && (!ready || renamedTo === undefined || renamedTo)) {
    return <div className="min-h-screen bg-hulma-ghost" />;
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-hulma-ghost">
        <Header forceDark />
        <main className="min-h-screen flex flex-col items-center justify-center text-center px-6">
          <span className="inline-block px-4 py-1.5 mb-4 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[10px] md:text-[11px] tracking-wide">
            Project not found
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-black text-hulma-brown">
            We couldn&apos;t find that project
          </h1>
          <p className="mt-2 text-xs md:text-[13px] text-hulma-brown/80">
            It may have been renamed or removed.
          </p>
          <Link
            to="/projects"
            className="mt-6 inline-flex items-center px-6 py-2.5 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[11px] md:text-xs hover:bg-hulma-brown hover:text-white transition-colors"
          >
            See All Projects
          </Link>
        </main>
      </div>
    );
  }

  const photos = project.gallery.length > 0
    ? project.gallery
    : [{ src: project.image, alt: project.imageAlt }];

  const details = [
    { label: 'Location', value: project.location, map: true },
    { label: 'Category', value: project.category },
    { label: 'Project Type', value: project.projectType ? formatProjectType(project.projectType) : '' },
    { label: 'Scope of Work', value: project.scope ? formatProjectType(project.scope) : '' },
    { label: 'Status', value: project.status },
    { label: 'Year', value: project.year },
  ].filter((d) => d.value);

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    project.mapQuery || `${project.name}, ${project.location}`
  )}`;

  const fade = (delay: number, extra = '') => ({
    className: `${extra} opacity-0-init ${isVisible ? 'animate-fade-up' : ''}`,
    style: { animationDelay: `${delay}ms` },
  });

  return (
    <div className="bg-hulma-ghost min-h-screen">
      <Header forceDark={project.darkHeader} />

      {/* Hero: the cover photo stays put while the panel below slides over it */}
      <section className="sticky top-0 z-0 h-[64vh] min-h-[440px] md:h-[80vh] md:min-h-[560px] overflow-hidden">
        <img
          src={project.image}
          alt={project.imageAlt || project.name}
          className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
          style={{ objectPosition: project.imagePosition || 'center' }}
        />
        <div className="absolute inset-0 bg-black/25" />
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/35 to-transparent" />

        {/* Breadcrumb, lined up with the nav bar */}
        <nav
          aria-label="Breadcrumb"
          className={`absolute inset-x-0 top-[100px] md:top-[108px] z-10 opacity-0-init ${isVisible ? 'animate-fade-in' : ''}`}
        >
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-1.5 text-[11px] md:text-xs text-white/75">
            <Link to="/projects" className="hover:text-white transition-colors">Projects</Link>
            <span className="text-white/50">/</span>
            <span className="text-white truncate" aria-current="page">{project.name}</span>
          </div>
        </nav>

        {/* Title block */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pb-16 md:pb-[120px]">
          <h1
            {...fade(200, `max-w-4xl text-[26px] sm:text-4xl md:text-5xl font-serif font-black text-white leading-[1.1] text-balance [text-shadow:0_2px_24px_rgba(0,0,0,0.25)]`)}
          >
            {project.name}
          </h1>
          {project.location && (
            <p {...fade(350, `mt-2 md:mt-3 max-w-xl text-[11px] md:text-xs text-white/90 text-balance`)}>
              {project.location}
            </p>
          )}
          <div {...fade(500, `mt-5 md:mt-7 flex flex-wrap justify-center gap-2.5 md:gap-4`)}>
            {project.category && (
              <Link
                to={`/projects?category=${encodeURIComponent(project.category)}`}
                className="min-w-[116px] md:min-w-[150px] px-6 py-2 rounded-full border border-white/70 bg-white/10 backdrop-blur-sm text-white text-[11px] md:text-xs text-center hover:bg-white/25 transition-colors"
              >
                {project.category}
              </Link>
            )}
            {project.status && (
              <span className="min-w-[116px] md:min-w-[150px] px-6 py-2 rounded-full border border-white/70 bg-white/10 backdrop-blur-sm text-white text-[11px] md:text-xs text-center">
                {project.status}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Panel with smooth corners that rides up over the hero */}
      <div className="relative z-10 -mt-16 md:-mt-[120px] bg-hulma-ghost smooth-top">
        <section className="max-w-7xl mx-auto px-4 pt-10 md:pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4 lg:gap-6 items-start">
            {/* Photos */}
            <div {...fade(300, `lg:sticky lg:top-28`)}>
              <ProjectGallery images={photos} video={project.video} projectName={project.name} />
            </div>

            {/* Info cards */}
            <div className="flex flex-col gap-3 md:gap-4">
              <article {...fade(400, `${CARD}`)}>
                <h2 className="text-xl md:text-2xl font-serif font-black text-hulma-brown leading-tight">
                  {project.name}
                </h2>
                {project.projectType && (
                  <p className="mt-1 text-xs md:text-sm text-hulma-brown/80">
                    {formatProjectType(project.projectType)}
                  </p>
                )}
                {project.description && (
                  <>
                    <h3 className="mt-5 md:mt-6 text-xs font-semibold text-hulma-brown">Description</h3>
                    <p className="mt-1.5 text-xs md:text-[13px] leading-relaxed text-hulma-brown/85 text-pretty">
                      {project.description}
                    </p>
                  </>
                )}
              </article>

              <section {...fade(500, `${CARD}`)}>
                <h3 className="text-xs font-semibold text-hulma-brown">Project Details</h3>
                <dl className="mt-2">
                  {details.map((d, i) => (
                    <div
                      key={d.label}
                      className={`flex items-baseline justify-between gap-6 py-3.5 md:py-4 ${
                        i < details.length - 1 ? 'border-b border-hulma-taupe/30' : 'pb-0'
                      }`}
                    >
                      <dt className="flex-shrink-0 text-xs md:text-[13px] text-hulma-brown/70">{d.label}</dt>
                      <dd className="text-xs md:text-[13px] text-hulma-brown text-right">
                        {d.map ? (
                          <a
                            href={mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-baseline gap-1 hover:text-hulma-orange transition-colors"
                            title="Open in Google Maps"
                          >
                            {d.value}
                            <Icon name="arrow-up-right" className="text-[11px] text-hulma-brown/50 group-hover:text-hulma-orange transition-colors" />
                          </a>
                        ) : (
                          d.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              {project.highlights.length > 0 && (
                <section {...fade(600, `${CARD}`)}>
                  <h3 className="text-xs font-semibold text-hulma-brown">Material Highlights</h3>
                  {/* Four to a row (two on narrow cards), filled from the left. */}
                  <ul className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-x-5 gap-y-7">
                    {project.highlights.map((h) => (
                      <li key={h.title} className="flex flex-col items-start text-left">
                        <HighlightIcon name={iconFor(h.icon)} />
                        <span className="mt-3.5 text-xs md:text-[13px] font-semibold leading-tight text-hulma-brown">{h.title}</span>
                        <span className="mt-1 text-[11px] leading-snug text-hulma-brown/75">{h.text}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </section>

        {/* More projects */}
        {otherProjects.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 pt-16 md:pt-24">
            <div className="flex items-end justify-between gap-4 mb-5 md:mb-6">
              <div>
                <span className="inline-block px-4 py-1.5 mb-3 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[10px] md:text-[11px] tracking-wide">
                  Keep Exploring
                </span>
                <h2 className="text-xl md:text-2xl lg:text-[28px] font-serif font-black text-hulma-brown leading-tight">
                  More Projects
                </h2>
              </div>
              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  {[
                    { dir: -1, icon: 'chevron-left' as const, label: 'Previous projects' },
                    { dir: 1, icon: 'chevron-right' as const, label: 'Next projects' },
                  ].map((b) => (
                    <button
                      key={b.dir}
                      type="button"
                      aria-label={b.label}
                      onClick={() => setMoreProjectsPage((p) => (p + b.dir + totalPages) % totalPages)}
                      className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full border border-hulma-taupe/60 text-hulma-brown hover:bg-hulma-brown hover:border-hulma-brown hover:text-white transition-colors cursor-pointer"
                    >
                      <Icon name={b.icon} className="text-lg" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
              {visibleProjects.map((p, i) => (
                <ProjectCard key={p.id} project={p} index={i} isVisible={isVisible} />
              ))}
            </div>
          </section>
        )}

        <div className="max-w-7xl mx-auto px-4 pt-14 md:pt-20 pb-16 md:pb-24">
          <CtaPill title="Have something in mind?" subtitle="Let's make it real." />
        </div>

        <Footer />
      </div>

      <BackToTop />
    </div>
  );
}
