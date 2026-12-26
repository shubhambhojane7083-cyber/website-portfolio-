import { Star } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function Testimonials() {
  const { data } = usePortfolio();
  const testimonials = data.testimonials;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  if (!testimonials.length) return null;

  return (
    <section
      id="testimonials"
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
              Client Notes
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-[-0.02em] leading-[1.12] text-white">
              What Clients Say
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-sm">
            Testimonials can be managed, updated, or toggled in the Admin Dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-[#101014] border border-white/[0.08] hover:border-white/[0.16] transition-colors"
            >
              <div>
                <div
                  className="flex items-center gap-1 mb-5"
                  aria-label={`${item.rating} out of 5 stars`}
                >
                  {Array.from({ length: item.rating }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                      aria-hidden="true"
                    />
                  ))}
                </div>

                <blockquote className="text-sm sm:text-base text-zinc-200 leading-[1.7]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <figcaption className="mt-7 pt-5 border-t border-white/[0.06] flex items-center gap-3.5">
                {item.avatarUrl ? (
                  <img
                    src={item.avatarUrl}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover border border-white/[0.12] shrink-0"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className={`w-11 h-11 rounded-full bg-gradient-to-br ${item.accentClass} border border-white/[0.12] flex items-center justify-center font-display text-sm font-semibold shrink-0`}
                  >
                    {item.initials}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-white truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-zinc-400 truncate">
                    {item.role} · {item.company}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
