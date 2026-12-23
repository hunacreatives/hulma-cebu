import { useNavigate } from 'react-router-dom';
import { formatProjectType, type Project } from '../../lib/cms';

/** Photo card used on the Projects page and under each project's page. */
export default function ProjectCard({
  project,
  index,
  isVisible,
}: {
  project: Project;
  index: number;
  isVisible: boolean;
}) {
  const navigate = useNavigate();

  return (
    <a
      href={`/project/${project.slug}`}
      onClick={(e) => {
        e.preventDefault();
        navigate(`/project/${project.slug}`);
      }}
      className={`group relative block w-full aspect-[14/9] cursor-pointer opacity-0-init ${
        isVisible ? 'animate-fade-up' : ''
      }`}
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      {/* The entrance animation holds the link's transform, so the hover
          zoom lives on this inner layer. */}
      <div className="pop absolute inset-0 overflow-hidden rounded-2xl bg-hulma-taupe/20">
      <img
        src={project.image}
        alt={project.imageAlt || project.name}
        loading={index < 6 ? 'eager' : 'lazy'}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectPosition: project.imagePosition || 'center' }}
      />
      {/* Shade so the white label stays readable on bright photos */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

      <div className="absolute left-4 right-4 bottom-3.5 md:left-5 md:bottom-4">
        <p className="text-sm text-white leading-tight truncate">{project.name}</p>
        {(project.projectType || project.category) && (
          <p className="mt-0.5 text-[11px] text-white/70 leading-tight truncate">
            {project.projectType ? formatProjectType(project.projectType) : project.category}
          </p>
        )}
      </div>
      </div>
    </a>
  );
}
