import { usePortfolio } from '../context/PortfolioContext';
import { SocialIcon } from './SocialIcons';

export function Footer() {
  const { data } = usePortfolio();
  const settings = data.site_settings;
  const socials = data.social_links;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.08] bg-[#070709]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/[0.06]">
          <div className="md:col-span-5">
            <a
              href="#home"
              className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-[0.04em] text-white"
            >
              {settings.logoImageUrl && (
                <img
                  src={settings.logoImageUrl}
                  alt={settings.logoText}
                  referrerPolicy="no-referrer"
                  className="h-6 w-auto object-contain rounded"
                />
              )}
              <span>{settings.logoText || 'DEVPORTFOLIO'}</span>
            </a>
            <p className="mt-3 text-sm text-zinc-400 leading-relaxed max-w-sm">
              {settings.footerIntro}
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-medium text-zinc-500 mb-4">
              Navigation
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-6">
              {settings.navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="text-sm text-zinc-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-medium text-zinc-500 mb-4">Connect</h3>
            <div className="flex flex-col gap-2.5">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 text-sm text-zinc-400 hover:text-white transition-colors w-fit"
                >
                  <SocialIcon id={social.platform} className="w-4 h-4" />
                  <span>{social.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p className="tabular-nums">
            &copy; {currentYear} {settings.footerCopyright}
          </p>
          <p>
            Designed &amp; Developed by{' '}
            <a
              href="#home"
              className="text-zinc-300 hover:text-white transition-colors"
            >
              {settings.siteName || settings.logoText || 'DEVPORTFOLIO'}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
