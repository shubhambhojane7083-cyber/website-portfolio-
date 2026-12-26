import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Home, LayoutDashboard, Lock, Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export function Navbar() {
  const { data, auth, navigate } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [brandMenuOpen, setBrandMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('#home');
  const brandMenuRef = useRef<HTMLDivElement | null>(null);

  const navLinks = data.site_settings.navLinks;
  const logoText = data.site_settings.logoText || 'DEVPORTFOLIO';
  const logoImageUrl = data.site_settings.logoImageUrl;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const sectionIds = navLinks
        .filter((l) => l.href.startsWith('#'))
        .map((link) => link.href.slice(1));
      let current = '#home';

      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 140) {
            current = `#${id}`;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [navLinks]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (brandMenuOpen) setBrandMenuOpen(false);
        if (mobileOpen) setMobileOpen(false);
      }
    };

    const onPointerDown = (event: MouseEvent) => {
      if (
        brandMenuRef.current &&
        !brandMenuRef.current.contains(event.target as Node)
      ) {
        setBrandMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [brandMenuOpen, mobileOpen]);

  const handleNavClick = () => {
    setMobileOpen(false);
    setBrandMenuOpen(false);
  };

  const handleGoHome = () => {
    setBrandMenuOpen(false);
    setMobileOpen(false);
    navigate('/#home');
  };

  const handleGoAdmin = () => {
    setBrandMenuOpen(false);
    setMobileOpen(false);
    navigate(auth.authenticated ? '/admin' : '/admin/login');
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled || mobileOpen || brandMenuOpen
          ? 'bg-[#09090b]/90 backdrop-blur-md border-b border-white/[0.08]'
          : 'bg-[#09090b]/60 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* DEVPORTFOLIO brand trigger with sleek Admin Login dropdown */}
        <div ref={brandMenuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setBrandMenuOpen((prev) => !prev)}
            aria-expanded={brandMenuOpen}
            aria-haspopup="menu"
            aria-controls="brand-dropdown-menu"
            className="inline-flex items-center gap-2 font-display text-base sm:text-lg font-bold tracking-[0.04em] text-zinc-100 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm py-1"
          >
            {logoImageUrl ? (
              <img
                src={logoImageUrl}
                alt={logoText}
                className="h-7 w-auto object-contain rounded"
                referrerPolicy="no-referrer"
              />
            ) : null}
            <span>{logoText}</span>
            <ChevronDown
              aria-hidden="true"
              className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${
                brandMenuOpen ? 'rotate-180 text-blue-400' : ''
              }`}
            />
          </button>

          <div
            id="brand-dropdown-menu"
            role="menu"
            aria-label="DEVPORTFOLIO menu"
            aria-hidden={!brandMenuOpen}
            className={`absolute left-0 top-full mt-2.5 w-52 rounded-xl bg-[#111116] border border-white/[0.12] shadow-2xl p-1.5 origin-top-left transition-all duration-150 ease-out ${
              brandMenuOpen
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto visible'
                : 'opacity-0 scale-95 -translate-y-1 pointer-events-none invisible'
            }`}
          >
            <button
              type="button"
              role="menuitem"
              tabIndex={brandMenuOpen ? 0 : -1}
              onClick={handleGoHome}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-zinc-200 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors text-left"
            >
              <Home className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
              <span>View Portfolio</span>
            </button>
            <div className="my-1 h-px bg-white/[0.08]" role="separator" />
            <button
              type="button"
              role="menuitem"
              tabIndex={brandMenuOpen ? 0 : -1}
              onClick={handleGoAdmin}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-zinc-200 hover:text-white hover:bg-blue-500/15 rounded-lg transition-colors text-left"
            >
              {auth.authenticated ? (
                <>
                  <LayoutDashboard className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                  <span>Open Dashboard</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                  <span>Admin Login</span>
                </>
              )}
            </button>
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm ${
                  isActive
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-px bg-blue-500 transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b]"
          >
            Hire Me
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/[0.1] bg-white/[0.03] text-zinc-200 hover:text-white hover:bg-white/[0.07] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`lg:hidden overflow-hidden transition-all duration-300 ease-out border-b border-white/[0.08] bg-[#0c0c10] ${
          mobileOpen ? 'max-h-[480px] opacity-100' : 'max-h-0 opacity-0 border-b-0'
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="px-5 py-4 flex flex-col gap-1"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={handleNavClick}
                className={`px-3 py-3 text-base font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-500/12 text-blue-300'
                    : 'text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <a
            href="#contact"
            onClick={handleNavClick}
            className="mt-2 inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
          >
            Hire Me
          </a>
        </nav>
      </div>
    </header>
  );
}
