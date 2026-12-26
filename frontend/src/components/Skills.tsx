import {
  Atom,
  Braces,
  Code2,
  Database,
  Flame,
  GitBranch,
  Layers,
  Palette,
  Server,
  Sparkles,
  Terminal,
  Wind,
} from 'lucide-react';
import type { SkillIconKey } from '../../../shared/portfolioTypes';
import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function SkillIcon({ iconKey }: { iconKey: SkillIconKey }) {
  const props = { className: 'w-5 h-5', 'aria-hidden': true as const };

  switch (iconKey) {
    case 'html':
      return <Code2 {...props} />;
    case 'css':
      return <Palette {...props} />;
    case 'js':
      return <Braces {...props} />;
    case 'react':
      return <Atom {...props} />;
    case 'nextjs':
      return <Layers {...props} />;
    case 'tailwind':
      return <Wind {...props} />;
    case 'node':
      return <Server {...props} />;
    case 'python':
      return <Terminal {...props} />;
    case 'supabase':
      return <Database {...props} />;
    case 'firebase':
      return <Flame {...props} />;
    case 'git':
      return <GitBranch {...props} />;
    case 'ai':
      return <Sparkles {...props} />;
    default:
      return <Code2 {...props} />;
  }
}

export function Skills() {
  const { data } = usePortfolio();
  const skills = data.skills;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  if (!skills.length) {
    return null;
  }

  return (
    <section
      id="skills"
      ref={ref}
      className="py-20 sm:py-28 border-b border-white/[0.06]"
    >
      <div
        className={`max-w-7xl mx-auto px-5 sm:px-8 reveal-item transition-all duration-500 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-400 mb-3">
              Stack &amp; Craft
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-[-0.02em] leading-[1.12] text-white">
              Skills &amp; Technologies
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
            Tools I rely on daily to build fast interfaces, reliable backends, and practical AI-assisted applications.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {skills.map((skill, idx) => (
            <div
              key={skill.id}
              className="group p-5 rounded-xl bg-[#101014] border border-white/[0.08] hover:border-white/[0.18] transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-white/[0.04] border border-white/[0.07] text-blue-400 flex items-center justify-center shrink-0 group-hover:bg-blue-500/12 group-hover:border-blue-500/30 transition-colors">
                    <SkillIcon iconKey={skill.iconKey} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-white truncate">
                      {skill.name}
                    </h3>
                    <p className="text-xs text-zinc-500 truncate">
                      {skill.group}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-zinc-400 tabular-nums shrink-0 mt-0.5">
                  {skill.level}%
                </span>
              </div>

              <div className="mt-4">
                <div
                  className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden"
                  role="progressbar"
                  aria-label={`${skill.name} working familiarity`}
                  aria-valuenow={skill.level}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-blue-500 origin-left transition-transform duration-700 ease-out"
                    style={{
                      transform: `scaleX(${isVisible ? skill.level / 100 : 0})`,
                      transitionDelay: `${Math.min(idx * 35, 350)}ms`,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-zinc-500">
                  {skill.levelLabel} working familiarity
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
