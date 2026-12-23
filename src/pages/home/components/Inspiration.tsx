import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjects } from '../../../lib/cms';
import Icon from '../../../components/Icon';

export default function Inspiration() {
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { projects: allProjects } = useProjects();
  // Featured projects lead the carousel.
  const projects = [...allProjects.filter((p) => p.featured), ...allProjects.filter((p) => !p.featured)];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  const [animKey, setAnimKey] = useState(0);
  const [btnActive, setBtnActive] = useState<'prev' | 'next' | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handlePrev = () => {
    setDirection('left');
    setAnimKey((k) => k + 1);
    setBtnActive('prev');
    setTimeout(() => setBtnActive(null), 300);
    setCurrentIndex((prev) => (prev === 0 ? projects.length - 3 : prev - 3));
  };

  const handleNext = () => {
    setDirection('right');
    setAnimKey((k) => k + 1);
    setBtnActive('next');
    setTimeout(() => setBtnActive(null), 300);
    setCurrentIndex((prev) => (prev + 3 >= projects.length ? 0 : prev + 3));
  };

  const visibleProjects = [
    projects[currentIndex % projects.length],
    projects[(currentIndex + 1) % projects.length],
    projects[(currentIndex + 2) % projects.length],
    projects[(currentIndex + 3) % projects.length],
    projects[(currentIndex + 4) % projects.length],
    projects[(currentIndex + 5) % projects.length],
  ];

  return (
    <section
      id="inspiration"
      ref={sectionRef}
      className="py-14 md:py-24 px-6 lg:px-12 bg-white"
    >
      <div className="max-w-7xl mx-auto">
        <h2
          className={`text-lg md:text-xl font-serif font-light text-center mb-8 md:mb-10 text-hulma-brown transition-all duration-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          Get Inspired
        </h2>

        <div className="relative px-0 md:px-16">
          {/* Left Arrow */}
          <button
            onClick={handlePrev}
            className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 hidden md:flex items-center justify-center rounded-full bg-white/80 hover:bg-white transition-all duration-200 shadow-lg cursor-pointer ${
              btnActive === 'prev' ? 'scale-90 bg-white' : 'scale-100'
            }`}
            aria-label="Previous projects"
          >
            <Icon name="chevron-left" className={`text-2xl text-hulma-green transition-transform duration-200 ${btnActive === 'prev' ? '-translate-x-1' : ''}`} />
          </button>

          {/* Right Arrow */}
          <button
            onClick={handleNext}
            className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 hidden md:flex items-center justify-center rounded-full bg-white/80 hover:bg-white transition-all duration-200 shadow-lg cursor-pointer ${
              btnActive === 'next' ? 'scale-90 bg-white' : 'scale-100'
            }`}
            aria-label="Next projects"
          >
            <Icon name="chevron-right" className={`text-2xl text-hulma-green transition-transform duration-200 ${btnActive === 'next' ? 'translate-x-1' : ''}`} />
          </button>

          <div
            key={animKey}
            className={`grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-3 ${
              isVisible ? (direction === 'right' ? 'carousel-slide-right' : 'carousel-slide-left') : ''
            }`}
          >
            {visibleProjects.map((project, index) => (
              <a
                key={`${project.id}-${currentIndex}-${index}`}
                href={`/project/${project.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/project/${project.slug}`);
                }}
                className="group pop relative overflow-hidden rounded-2xl cursor-pointer"
                onMouseEnter={() => setHoveredId(project.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.name}
                    className="w-full h-full object-cover object-top grayscale group-hover:grayscale-0 transition-[filter] duration-700"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t from-black/55 to-transparent transition-all duration-500 ${
                      hoveredId === project.id ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <span className="text-white text-[11px] font-medium leading-tight block">{project.name}</span>
                      <span className="text-white/70 text-[10px] mt-0.5 block">{project.location}</span>
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* View More Button */}
        <div className="flex justify-center mt-12">
          <button
            onClick={() => navigate('/projects')}
            className="px-8 py-3 bg-hulma-green text-white text-xs font-medium rounded-full hover:bg-hulma-green/90 transition-all duration-300 shadow-md hover:shadow-lg whitespace-nowrap cursor-pointer press"
          >
            View More Projects
          </button>
        </div>
      </div>
    </section>
  );
}