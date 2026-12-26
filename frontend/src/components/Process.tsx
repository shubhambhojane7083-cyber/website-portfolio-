import { Check, Code2, Compass, Layers, PenTool, Rocket } from 'lucide-react';
import type { ProcessIconKey } from '../../../shared/portfolioTypes';
import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function ProcessIcon({ icon }: { icon: ProcessIconKey }) {
  const props = { className: 'w-4 h-4', 'aria-hidden': true as const };
  switch (icon) {
    case 'pen':
      return <PenTool {...props} />;
    case 'code':
      return <Code2 {...props} />;
    case 'rocket':
      return <Rocket {...props} />;
    case 'check':
      return <Check {...props} />;
    case 'layers':
      return <Layers {...props} />;
    default:
      return <Compass {...props} />;
  }
}

export function Process() {
  const { data } = usePortfolio();
  const steps = data.work_process;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  if (!steps.length) return null;

  return (
    <section
      id="process"
      ref={ref}
      className="py-20 sm:py-28 border-b border-white/[0.06]"
    >
      <div
        className={`max-w-7xl mx-auto px-5 sm:px-8 reveal-item transition-all duration-500 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-medium text-blue-400 mb-3">Process</p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-[-0.02em] leading-[1.12] text-white">
            How I Work
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
            A calm, transparent workflow from first conversation to launch.
          </p>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-6 left-0 right-0 h-px bg-white/[0.09]"
          />

          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
            {steps.map((step) => (
              <li key={step.id} className="relative flex flex-col">
                <div className="flex items-center gap-4 mb-5">
                  <span className="relative z-10 inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#101014] border border-blue-500/35 font-mono text-sm font-medium text-blue-400 tabular-nums shrink-0">
                    {step.number}
                  </span>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 bg-white/[0.08] lg:hidden"
                  />
                </div>

                <h3 className="font-display text-xl font-semibold text-white tracking-[-0.01em]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-zinc-300">
                  {step.summary}
                </p>
                <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
