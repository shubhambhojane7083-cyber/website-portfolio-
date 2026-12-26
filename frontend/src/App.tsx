import { Lock, Wrench } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Services } from './components/Services';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { Process } from './components/Process';
import { Testimonials } from './components/Testimonials';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { BackToTop } from './components/BackToTop';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminApp } from './components/admin/AdminApp';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';

function AppRouter() {
  const { pathname, data, auth, navigate } = usePortfolio();

  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  if (normalizedPath === '/admin/login') {
    return <AdminLogin />;
  }

  if (normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')) {
    return <AdminApp />;
  }

  const { site_settings } = data;
  const vis = site_settings.sectionVisibility;

  if (site_settings.maintenanceMode && !auth.authenticated) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-2xl border border-white/[0.1] bg-[#101014] p-8 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
            <Wrench className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">
            {site_settings.siteName}
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            {site_settings.maintenanceMessage ||
              'Currently performing scheduled maintenance. Please check back shortly.'}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Admin Login</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <a
        href="#home"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      <Navbar />

      <main>
        {vis.hero && <Hero />}
        {vis.about && <About />}
        {vis.services && <Services />}
        {vis.projects && <Projects />}
        {vis.skills && <Skills />}
        {vis.process && <Process />}
        {vis.testimonials && <Testimonials />}
        {vis.contact && <Contact />}
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <AppRouter />
    </PortfolioProvider>
  );
}
