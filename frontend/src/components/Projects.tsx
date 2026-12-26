import { useMemo, useState } from 'react';
import { ArrowUpRight, Code2, ExternalLink } from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import {
  filterProjects,
  getProjectCategoryCounts,
} from '../utils/portfolioLogic';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { ProjectVisual } from './ProjectVisual';
import { ProjectModal } from './ProjectModal';
import { BTN_PRIMARY_SM, BTN_SECONDARY_SM } from './buttonStyles';

export function Projects() {
  const { data } = usePortfolio();
  const projects = data.projects;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const counts = useMemo(() => getProjectCategoryCounts(projects), [projects]);
  const filteredProjects = useMemo(
    () => filterProjects(projects, activeCategory),
    [projects, activeCategory]
  );

  return (
    <section
      id="projects"
      ref={ref}
      className="py-20 sm:py-28 border-b border-white/[0.06]"
    >
      <div
        className={`max-w-7xl mx-auto px-5 sm:px-8 reveal-item transition-all duration-500 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <p className="text-sm font-medium text-blue-400 mb-3">
              Featured Work
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-[-0.02em] leading-[1.12] text-white">
              Selected Projects
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-xl">
              Web platforms, interactive applications, and AI concepts. Click any project to inspect the overview and highlights.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#111116] border border-white/[0.08] self-start lg:self-auto"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`ml-1.5 font-mono text-xs tabular-nums ${
                      isSelected ? 'text-blue-100' : 'text-zinc-500'
                    }`}
                  >
                    {counts[category]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="rounded-2xl bg-[#101014] border border-white/[0.08] p-12 text-center">
            <p className="text-zinc-300 font-medium">
              No published projects in {activeCategory} yet.
            </p>
            <p className="text-sm text-zinc-500 mt-1">
              Publish projects in this category from the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div
            data-testid="projects-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col rounded-2xl overflow-hidden bg-[#101014] border border-white/[0.08] hover:border-white/[0.2] transition-all duration-200"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  aria-label={`Inspect ${project.title} — ${project.subtitle}`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#0a0a0d] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
                >
                  <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                    <ProjectVisual project={project} />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-200 flex items-end justify-end p-4"
                  >
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-black/70 border border-white/[0.16] text-white opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>

                <div className="flex flex-col flex-1 p-6">
                  <p className="text-xs text-zinc-500 font-medium tabular-nums mb-1.5">
                    {project.category} · {project.year}
                    {project.featured ? ' · Featured' : ''}
                  </p>

                  <h3 className="font-display text-xl font-semibold text-white tracking-[-0.01em] leading-snug">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-left hover:text-blue-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
                    >
                      {project.title}
                    </button>
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-zinc-300 mt-0.5">
                    {project.subtitle}
                  </p>

                  <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed flex-1">
                    {project.description}
                  </p>

                  <p className="mt-4 pt-4 border-t border-white/[0.06] text-xs text-zinc-400">
                    {project.tags.join(' · ')}
                  </p>

                  <div className="mt-4 flex items-center gap-3">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Live demo for ${project.title}`}
                        className={BTN_PRIMARY_SM}
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                    {project.sourceUrl && (
                      <a
                        href={project.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Source code for ${project.title}`}
                        className={BTN_SECONDARY_SM}
                      >
                        <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Source Code</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
