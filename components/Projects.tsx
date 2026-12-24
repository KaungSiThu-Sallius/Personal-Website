import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PROJECTS, PROJECT_CATEGORIES } from '../constants';
import { Project } from '../types';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Github, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const ITEMS_PER_PAGE = 4;

interface ProjectCardProps {
  project: Project;
  reducedMotion: boolean;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, reducedMotion }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef({ rx: 0, ry: 0, trx: 0, try_: 0, active: false });

  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const t = tiltRef.current;
      const rate = 1 - Math.exp(-12 * dt);
      t.rx += (t.trx - t.rx) * rate;
      t.ry += (t.try_ - t.ry) * rate;

      if (cardRef.current) {
        if (Math.abs(t.rx) > 0.01 || Math.abs(t.ry) > 0.01 || t.active) {
          cardRef.current.style.transform =
            `perspective(1100px) rotateX(${t.rx.toFixed(2)}deg) rotateY(${t.ry.toFixed(2)}deg)`;
        } else {
          cardRef.current.style.transform = '';
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = (x / rect.width) * 2 - 1;
    const ny = (y / rect.height) * 2 - 1;

    tiltRef.current.active = true;
    tiltRef.current.trx = -ny * 4.5;
    tiltRef.current.try_ = nx * 4.5;

    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '1';
      spotlightRef.current.style.background =
        `radial-gradient(420px circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(132, 169, 140, 0.16), rgba(82, 121, 111, 0.05) 45%, transparent 72%)`;
    }
  };

  const handlePointerLeave = () => {
    tiltRef.current.active = false;
    tiltRef.current.trx = 0;
    tiltRef.current.try_ = 0;
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 border border-slate-200 hover:border-sage-300/80 flex flex-col group h-full will-change-transform"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Cursor spotlight layer */}
      {!reducedMotion && (
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300"
        />
      )}

      <div className="relative overflow-hidden h-64 flex-shrink-0">
        <img
          src={project.imageUrl}
          alt={project.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors duration-300"></div>
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur text-slate-800 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
          {project.category}
        </div>
      </div>

      <div className="relative z-10 p-8 flex flex-col flex-grow">
        <h3 className="text-2xl font-serif font-bold text-slate-800 mb-3 group-hover:text-sage-600 transition-colors">
          {project.title}
        </h3>
        <p className="text-slate-600 mb-6 leading-relaxed flex-grow">
          {project.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          {project.tags.map(tag => (
            <span key={tag} className="text-xs font-medium text-slate-500 bg-slate-50 px-2 py-1 rounded">
              #{tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4 pt-6 border-t border-slate-100 mt-auto">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${project.title} source code on GitHub`}
              className="flex items-center text-slate-600 hover:text-slate-900 font-medium transition-colors text-sm"
            >
              <Github size={18} className="mr-2" />
              View Code
            </a>
          )}
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.demoLabel || 'View live project'} for ${project.title}`}
              className="flex items-center text-sage-600 hover:text-sage-800 font-medium transition-colors text-sm ml-auto"
            >
              {project.demoLabel || "View Live"}
              <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

const Projects: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const reducedMotion = useReducedMotion();

  const filteredProjects = useMemo(() => {
    return [...PROJECTS].reverse().filter(project => (
      activeCategory === "All" || project.category === activeCategory || project.tags.includes(activeCategory)
    ));
  }, [activeCategory]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const currentProjects = filteredProjects.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="projects" className="py-24 bg-white relative border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-slate-800 mb-4">Featured Projects</h2>
          <div className="w-20 h-1 bg-sage-400 mx-auto rounded-full mb-8"></div>
          <p className="mx-auto mb-8 max-w-2xl text-slate-500">Browse selected work across analytics, machine learning, and data products.</p>

          <div className="mb-8 flex flex-wrap justify-center gap-2" aria-label="Filter projects by category">
            {PROJECT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeCategory === category
                  ? 'bg-sage-600 text-white shadow-md'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-sage-300 hover:text-sage-600'
                  }`}
              >
                {category}
              </button>
            ))}
          </div>
          <p className="mb-2 text-sm text-slate-400" aria-live="polite">
            Showing {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-10 min-h-[500px]">
          {currentProjects.map((project) => (
            <ProjectCard key={project.id} project={project} reducedMotion={reducedMotion} />
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            <p>No projects found in this category.</p>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-16 gap-2">
            <button
              onClick={() => handlePageChange(safeCurrentPage - 1)}
              disabled={safeCurrentPage === 1}
              aria-label="Previous projects page"
              className={`p-2 rounded-full border ${safeCurrentPage === 1 ? 'border-slate-100 text-slate-300 cursor-not-allowed' : 'border-slate-300 text-slate-600 hover:bg-slate-50 hover:text-sage-600'}`}
            >
              <ChevronLeft size={20} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                aria-label={`Projects page ${page}`}
                aria-current={safeCurrentPage === page ? 'page' : undefined}
                className={`w-10 h-10 rounded-full font-medium transition-all ${safeCurrentPage === page
                  ? 'bg-sage-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-50'
                  }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => handlePageChange(safeCurrentPage + 1)}
              disabled={safeCurrentPage === totalPages}
              aria-label="Next projects page"
              className={`p-2 rounded-full border ${safeCurrentPage === totalPages ? 'border-slate-100 text-slate-300 cursor-not-allowed' : 'border-slate-300 text-slate-600 hover:bg-slate-50 hover:text-sage-600'}`}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Projects;
