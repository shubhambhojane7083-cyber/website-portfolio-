import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Briefcase, Code2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SocialIcon } from './SocialIcons';
import { BTN_PRIMARY, BTN_SECONDARY } from './buttonStyles';

export function Hero() {
  const { data } = usePortfolio();
  const hero = data.hero_content;
  const stats = data.statistics;
  const socials = data.social_links;
  const showStats = data.site_settings.sectionVisibility.stats;
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <section
      id="home"
      className="relative pt-22 pb-12 sm:pt-24 sm:pb-14 lg:pt-[96px] lg:pb-12 overflow-hidden"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-grid opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[8%] w-[520px] h-[520px] rounded-full bg-blue-600/[0.12] blur-[120px] animate-ambient-drift"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[45%] -left-24 w-[380px] h-[380px] rounded-full bg-indigo-500/[0.08] blur-[110px]"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div
            className={`${
              hero.showPortrait ? 'lg:col-span-7' : 'lg:col-span-10'
            } flex flex-col justify-center py-2`}
          >
            {hero.showAvailability && hero.availability && (
              <div className="inline-flex items-center gap-2 text-sm text-blue-400 font-medium mb-5">
                <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{hero.availability}</span>
              </div>
            )}

            {hero.greeting && (
              <p className="text-base sm:text-lg text-zinc-400 font-medium mb-2.5 tracking-[0.01em]">
                {hero.greeting}
              </p>
            )}

            <h1 className="font-display text-[clamp(2.35rem,4.5vw,3.95rem)] font-semibold leading-[1.07] tracking-[-0.025em] text-white max-w-2xl">
              {hero.headline}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-zinc-400 leading-[1.65] max-w-[56ch]">
              {hero.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              {hero.primaryButtonText && (
                <a
                  href={hero.primaryButtonHref || '#projects'}
                  className={BTN_PRIMARY}
                >
                  <span>{hero.primaryButtonText}</span>
                  <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                </a>
              )}

              {hero.showSecondaryButton && hero.secondaryButtonText && (
                <a
                  href={hero.secondaryButtonHref || '#contact'}
                  className={BTN_SECONDARY}
                >
                  <span>{hero.secondaryButtonText}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
            </div>

            {hero.showSocials && socials.length > 0 && (
              <div className="mt-8 pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-6">
                <span className="text-xs text-zinc-500 font-medium">Connect</span>
                <div className="flex flex-wrap items-center gap-5">
                  {socials.map((social) => (
                    <a
                      key={social.id}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${social.label} profile`}
                      className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
                    >
                      <SocialIcon id={social.platform} className="w-4 h-4" />
                      <span className="hidden sm:inline">{social.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {hero.showPortrait && (
            <div className="lg:col-span-5 flex items-stretch">
              <div className="relative w-full aspect-[4/5] lg:aspect-auto lg:h-[520px] rounded-2xl overflow-hidden border border-white/[0.09] bg-[#101014]">
                {hero.portraitUrl && !portraitFailed ? (
                  <img
                    src={hero.portraitUrl}
                    alt={hero.portraitAlt || hero.captionTitle}
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#14141b] via-[#0f1015] to-[#0a0f1d]">
                    <div className="w-16 h-16 rounded-2xl border border-white/[0.1] bg-blue-500/10 flex items-center justify-center text-blue-400 mb-4">
                      <Code2 className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <p className="font-display text-xl font-semibold text-white">
                      {hero.captionTitle}
                    </p>
                    <p className="text-sm text-zinc-400 mt-1">
                      {hero.captionSubtitle}
                    </p>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 px-6 py-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-display text-base font-semibold text-white">
                      {hero.captionTitle}
                    </p>
                    <p className="text-xs text-zinc-300 mt-0.5">
                      {hero.captionSubtitle}
                    </p>
                  </div>
                  <p className="font-mono text-xs text-zinc-300 tabular-nums shrink-0">
                    {hero.captionLocation}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {showStats && stats.length > 0 && (
          <div className="mt-9 lg:mt-10 grid grid-cols-2 lg:grid-cols-4 border-y border-white/[0.08]">
            {stats.map((stat, idx) => (
              <div
                key={stat.id}
                className={`py-5 sm:py-6 px-4 sm:px-6 ${
                  idx % 2 === 1 ? 'border-l border-white/[0.08]' : ''
                } ${
                  idx >= 2
                    ? 'border-t lg:border-t-0 lg:border-l border-white/[0.08]'
                    : ''
                }`}
              >
                <p className="font-display text-3xl sm:text-[2.15rem] font-semibold text-white tracking-[-0.02em] tabular-nums">
                  {stat.value}
                </p>
                <p className="text-sm font-medium text-zinc-300 mt-1">
                  {stat.label}
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">{stat.note}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
