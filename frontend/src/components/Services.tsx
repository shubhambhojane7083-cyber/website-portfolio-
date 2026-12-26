import {
  Code2,
  Cpu,
  Globe,
  Layers,
  LayoutDashboard,
  RefreshCw,
  Rocket,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { ServiceIconKey } from '../../../shared/portfolioTypes';
import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function ServiceIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: ServiceIconKey;
  className?: string;
}) {
  switch (name) {
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'layout':
      return <LayoutDashboard className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'rocket':
      return <Rocket className={className} aria-hidden="true" />;
    case 'smartphone':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'refresh':
      return <RefreshCw className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />;
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}

export function Services() {
  const { data } = usePortfolio();
  const services = data.services;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  if (!services.length) {
    return null;
  }

  return (
    <section
      id="services"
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
            <p className="text-sm font-medium text-blue-400 mb-3">Services</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-[-0.02em] leading-[1.12] text-white">
              What I Can Build For You
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
            Focused web, interface, and AI development services tailored to launch quickly and scale cleanly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {services.map((service) => (
            <article
              key={service.id}
              className="group relative flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-[#101014] border border-white/[0.08] hover:border-blue-500/40 hover:-translate-y-1 transition-all duration-200 ease-out"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  {service.imageUrl ? (
                    <img
                      src={service.imageUrl}
                      alt={service.title}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-xl object-cover border border-white/[0.1]"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-blue-500/[0.1] text-blue-400 flex items-center justify-center group-hover:bg-blue-500/[0.18] transition-colors">
                      <ServiceIcon name={service.icon} />
                    </div>
                  )}
                  <span className="font-mono text-xs text-zinc-500 tabular-nums">
                    {service.number}
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold text-white tracking-[-0.01em]">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-zinc-400 leading-relaxed">
                  {service.description}
                </p>
              </div>

              <p className="mt-6 pt-4 border-t border-white/[0.06] text-xs text-zinc-500">
                {service.deliverables}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
