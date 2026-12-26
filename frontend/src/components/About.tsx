import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function About() {
  const { data } = usePortfolio();
  const about = data.about_content;
  const showMarquee =
    data.site_settings.sectionVisibility.marquee && about.marqueeItems.length > 0;
  const showAbout = data.site_settings.sectionVisibility.about;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  const marqueeLoop = [...about.marqueeItems, ...about.marqueeItems];

  return (
    <>
      {showMarquee && (
        <div
          aria-hidden="true"
          className="border-b border-white/[0.06] bg-[#0c0c10] py-4 overflow-hidden select-none"
        >
          <div className="animate-marquee items-center gap-10">
            {marqueeLoop.map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="inline-flex items-center gap-10 text-sm text-zinc-500 font-medium whitespace-nowrap"
              >
                <span>{item}</span>
                <span className="text-blue-500/70">·</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {showAbout && (
        <section
          id="about"
          ref={ref}
          className="py-20 sm:py-28 border-b border-white/[0.06]"
        >
          <div
            className={`max-w-7xl mx-auto px-5 sm:px-8 reveal-item transition-all duration-500 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-sm font-medium text-blue-400">
                  {about.eyebrow || 'About'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-[-0.02em] leading-[1.12] text-white">
                  {about.heading}
                </h2>
                {about.experienceSummary && (
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {about.experienceSummary}
                  </p>
                )}
                {about.portraitUrl && (
                  <div className="pt-2">
                    <img
                      src={about.portraitUrl}
                      alt={about.heading}
                      referrerPolicy="no-referrer"
                      className="w-full max-w-xs aspect-[4/3] object-cover rounded-2xl border border-white/[0.08]"
                    />
                  </div>
                )}
                {about.editableNote && (
                  <p className="text-xs text-zinc-500">{about.editableNote}</p>
                )}
              </div>

              <div className="lg:col-span-7 space-y-5">
                <p className="text-lg sm:text-xl text-zinc-200 leading-[1.65] max-w-[62ch]">
                  {about.description}
                </p>
                {about.extra && (
                  <p className="text-base text-zinc-400 leading-[1.7] max-w-[64ch]">
                    {about.extra}
                  </p>
                )}

                {about.achievements.length > 0 && (
                  <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-white/[0.08]">
                    {about.achievements.map((ach) => (
                      <div key={ach.id}>
                        <h3 className="font-display text-base font-semibold text-white">
                          {ach.title}
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">
                          {ach.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
