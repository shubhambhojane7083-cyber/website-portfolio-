import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type {
  AuthStatusResponse,
  PortfolioPublicData,
} from '../../../shared/portfolioTypes';
import {
  ABOUT_FALLBACK,
  CONTACT_FALLBACK,
  HERO_FALLBACK,
  PROCESS_STEPS,
  PROJECTS,
  SERVICES,
  SETTINGS_FALLBACK,
  SKILLS,
  SOCIAL_LINKS,
  STATS,
  TESTIMONIALS,
} from '../data/portfolioData';
import { portfolioApi, setMemoryAuthToken } from '../utils/api';

function buildFallbackPublic(): PortfolioPublicData {
  return {
    updatedAt: '',
    site_settings: SETTINGS_FALLBACK,
    hero_content: HERO_FALLBACK,
    about_content: ABOUT_FALLBACK,
    statistics: STATS,
    services: SERVICES,
    projects: PROJECTS,
    skills: SKILLS,
    work_process: PROCESS_STEPS,
    testimonials: TESTIMONIALS,
    contact_config: CONTACT_FALLBACK,
    social_links: SOCIAL_LINKS,
  };
}

interface PortfolioContextValue {
  data: PortfolioPublicData;
  loading: boolean;
  pathname: string;
  navigate: (to: string, options?: { replace?: boolean }) => void;
  refreshPublic: () => Promise<void>;
  auth: AuthStatusResponse;
  authLoading: boolean;
  refreshAuth: () => Promise<AuthStatusResponse>;
  applyAuthSuccess: (token: string, user: { email: string; name: string }) => void;
  signOut: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioPublicData>(buildFallbackPublic);
  const [loading, setLoading] = useState(true);
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [auth, setAuth] = useState<AuthStatusResponse>({
    configured: false,
    envManaged: false,
    authenticated: false,
    user: null,
  });
  const [authLoading, setAuthLoading] = useState(true);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean }) => {
      if (typeof window === 'undefined') return;
      const hashIdx = to.indexOf('#');
      const targetPath = hashIdx >= 0 ? to.slice(0, hashIdx) || '/' : to;
      const hash = hashIdx >= 0 ? to.slice(hashIdx) : '';

      if (options?.replace) {
        window.history.replaceState({}, '', targetPath + hash);
      } else {
        window.history.pushState({}, '', targetPath + hash);
      }
      setPathname(targetPath);

      if (hash) {
        window.setTimeout(() => {
          const el = document.getElementById(hash.slice(1));
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    []
  );

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshPublic = useCallback(async () => {
    try {
      const next = await portfolioApi.getPublic();
      setData(next);
    } catch {
      // Keep fallback/last known state when offline
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const status = await portfolioApi.getAuthStatus();
      setAuth(status);
      return status;
    } catch {
      const fallback: AuthStatusResponse = {
        configured: false,
        envManaged: false,
        authenticated: false,
        user: null,
      };
      setAuth(fallback);
      return fallback;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPublic();
    refreshAuth();
  }, [refreshPublic, refreshAuth]);

  // Synchronize document title, SEO meta tags, favicon, and accent CSS variable
  useEffect(() => {
    const settings = data.site_settings;
    if (settings.seoTitle) {
      document.title = pathname.startsWith('/admin')
        ? `Admin — ${settings.siteName}`
        : settings.seoTitle;
    }

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el && content) {
        el.setAttribute('content', content);
      }
    };

    setMeta('meta[name="description"]', settings.seoDescription);
    setMeta('meta[property="og:title"]', settings.seoTitle);
    setMeta('meta[property="og:description"]', settings.seoDescription);

    let kw = document.querySelector('meta[name="keywords"]');
    if (!kw && settings.seoKeywords) {
      kw = document.createElement('meta');
      kw.setAttribute('name', 'keywords');
      document.head.appendChild(kw);
    }
    if (kw) {
      kw.setAttribute('content', settings.seoKeywords);
    }

    if (settings.faviconUrl) {
      let icon = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!icon) {
        icon = document.createElement('link');
        icon.rel = 'icon';
        document.head.appendChild(icon);
      }
      icon.href = settings.faviconUrl;
    }

    if (/^#[0-9a-fA-F]{6}$/.test(settings.accentColor)) {
      document.documentElement.style.setProperty('--accent', settings.accentColor);
    }
  }, [data.site_settings, pathname]);

  const applyAuthSuccess = useCallback(
    (token: string, user: { email: string; name: string }) => {
      setMemoryAuthToken(token);
      setAuth((prev) => ({
        ...prev,
        configured: true,
        authenticated: true,
        user,
      }));
    },
    []
  );

  const signOut = useCallback(async () => {
    try {
      await portfolioApi.logout();
    } catch {
      // Proceed clearing local memory state even on network hiccup
    }
    setMemoryAuthToken(null);
    setAuth((prev) => ({ ...prev, authenticated: false, user: null }));
    navigate('/admin/login', { replace: true });
  }, [navigate]);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        pathname,
        navigate,
        refreshPublic,
        auth,
        authLoading,
        refreshAuth,
        applyAuthSuccess,
        signOut,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within PortfolioProvider');
  }
  return ctx;
}
