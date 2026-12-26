import { useEffect, useRef } from 'react';
import { Check, Code2, ExternalLink, Info, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { ProjectVisual } from './ProjectVisual';
import { BTN_ICON } from './buttonStyles';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#111116] border border-white/[0.12] shadow-2xl">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={`Close ${project.title} details`}
          className={`absolute top-4 right-4 z-10 w-10 h-10 ${BTN_ICON}`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-[16/10] w-full overflow-hidden border-b border-white/[0.08] bg-[#0a0a0d]">
          <ProjectVisual project={project} />
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs text-zinc-400 font-medium mb-2 tabular-nums">
              {project.category} · {project.year}
              {project.status === 'draft' ? ' · Draft Preview' : ''}
            </p>
            <h3
              id="project-modal-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em]"
            >
              {project.title}
              {project.subtitle ? ` — ${project.subtitle}` : ''}
            </h3>
            <p className="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed">
              {project.overview || project.description}
            </p>
          </div>

          {project.additionalImages && project.additionalImages.length > 0 && (
            <div className="pt-5 border-t border-white/[0.08]">
              <h4 className="font-display text-sm font-semibold text-white mb-3">
                Gallery
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {project.additionalImages.map((imgUrl, idx) => (
                  <img
                    key={`${imgUrl}-${idx}`}
                    src={imgUrl}
                    alt={`${project.title} screenshot ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover rounded-xl border border-white/[0.08]"
                  />
                ))}
              </div>
            </div>
          )}

          {project.highlights.length > 0 && (
            <div className="pt-5 border-t border-white/[0.08]">
              <h4 className="font-display text-sm font-semibold text-white mb-3">
                Key Highlights
              </h4>
              <ul className="space-y-2.5">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-zinc-300"
                  >
                    <Check
                      className="w-4 h-4 text-blue-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.tags.length > 0 && (
            <div className="pt-5 border-t border-white/[0.08]">
              <h4 className="font-display text-sm font-semibold text-white mb-2">
                Technologies Used
              </h4>
              <p className="text-sm text-zinc-400">
                {project.tags.join(' · ')}
              </p>
            </div>
          )}

          <div className="pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <span>Live Demo</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
              {project.sourceUrl && (
                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-zinc-200 border border-white/[0.14] hover:border-white/[0.28] hover:bg-white/[0.05] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <Code2 className="w-4 h-4" aria-hidden="true" />
                  <span>Source Code</span>
                </a>
              )}
            </div>

            {project.isPlaceholderLinks && (
              <p className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Placeholder URLs — editable in Admin Panel</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
