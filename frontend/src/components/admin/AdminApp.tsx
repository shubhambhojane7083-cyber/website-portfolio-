import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { PortfolioAdminData } from '../../../../shared/portfolioTypes';
import { usePortfolio } from '../../context/PortfolioContext';
import { portfolioApi } from '../../utils/api';
import { AdminLayout } from './AdminLayout';
import {
  ADMIN_TAB_PATHS,
  resolveAdminTabFromPath,
  type AdminTabId,
} from './adminTypes';
import { ConfirmDialog } from './ConfirmDialog';
import {
  AboutEditor,
  ContactConfigEditor,
  HeroEditor,
  ProcessEditor,
  ServicesEditor,
  SkillsEditor,
  SocialLinksEditor,
  StatisticsEditor,
  TestimonialsEditor,
} from './ContentEditors';
import { MessagesInbox } from './MessagesInbox';
import { OverviewPanel } from './OverviewPanel';
import { ProjectsManager } from './ProjectsManager';
import { SeoSettingsEditor, WebsiteSettingsEditor } from './SettingsEditors';
import { ToastBanner, type ToastMessage } from './ToastBanner';

export function AdminApp() {
  const { auth, authLoading, pathname, navigate, refreshPublic, signOut } =
    usePortfolio();

  const [adminData, setAdminData] = useState<PortfolioAdminData | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const activeTab = resolveAdminTabFromPath(pathname);

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    const id = Date.now();
    setToast({ id, kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 4000);
  }, []);

  // Protect route: redirect unauthenticated visitors to /admin/login
  useEffect(() => {
    if (!authLoading && !auth.authenticated) {
      navigate('/admin/login', { replace: true });
    }
  }, [authLoading, auth.authenticated, navigate]);

  // Warn before closing browser tab if there are unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const loadAdminOverview = useCallback(async () => {
    try {
      setLoadError('');
      const next = await portfolioApi.getAdminOverview();
      setAdminData(next);
    } catch (err) {
      const status =
        err && typeof err === 'object' && 'status' in err
          ? Number((err as { status?: number }).status)
          : 0;
      if (status === 401) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load admin workspace.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (auth.authenticated) {
      loadAdminOverview();
    }
  }, [auth.authenticated, loadAdminOverview]);

  const refreshBoth = useCallback(async () => {
    await Promise.all([loadAdminOverview(), refreshPublic()]);
  }, [loadAdminOverview, refreshPublic]);

  const requestNavigation = useCallback(
    (action: () => void) => {
      if (dirty) {
        setPendingAction(() => action);
      } else {
        action();
      }
    },
    [dirty]
  );

  const handleSelectTab = (tab: AdminTabId) => {
    if (tab === activeTab) return;
    requestNavigation(() => {
      setDirty(false);
      navigate(ADMIN_TAB_PATHS[tab]);
    });
  };

  const handleSaveSection = async (
    endpoint: string,
    payload: unknown,
    successText: string
  ) => {
    try {
      await portfolioApi.saveSection(endpoint, payload);
      await refreshBoth();
      setDirty(false);
      showToast('success', successText);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save changes.';
      showToast('error', msg);
      throw err;
    }
  };

  if (authLoading || (!auth.authenticated && !loadError)) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-zinc-400 gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
        <span className="text-sm">Verifying session...</span>
      </div>
    );
  }

  return (
    <AdminLayout
      siteLogoText={adminData?.site_settings.logoText || 'DEVPORTFOLIO'}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      onViewSite={() =>
        requestNavigation(() => {
          setDirty(false);
          navigate('/');
        })
      }
      onLogout={() =>
        requestNavigation(() => {
          setDirty(false);
          signOut();
        })
      }
      userEmail={auth.user?.email || ''}
      userName={auth.user?.name || 'Admin'}
      unreadCount={adminData?.stats.unreadMessages || 0}
      dirty={dirty}
    >
      {loadingData ? (
        <div className="flex items-center justify-center py-24 text-zinc-400 gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
          <span className="text-sm">Loading dashboard data...</span>
        </div>
      ) : loadError || !adminData ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <p className="text-sm text-red-200">{loadError || 'Unable to load data.'}</p>
          <button
            type="button"
            onClick={loadAdminOverview}
            className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/20"
          >
            Retry
          </button>
        </div>
      ) : activeTab === 'overview' ? (
        <OverviewPanel adminData={adminData} onNavigateTab={handleSelectTab} />
      ) : activeTab === 'hero' ? (
        <HeroEditor
          initial={adminData.hero_content}
          mediaFiles={adminData.media_files}
          onMediaChanged={loadAdminOverview}
          onDirtyChange={setDirty}
          onSave={(val) =>
            handleSaveSection('/api/admin/hero', val, 'Hero section updated.')
          }
        />
      ) : activeTab === 'about' ? (
        <AboutEditor
          initial={adminData.about_content}
          mediaFiles={adminData.media_files}
          onMediaChanged={loadAdminOverview}
          onDirtyChange={setDirty}
          onSave={(val) =>
            handleSaveSection('/api/admin/about', val, 'About section updated.')
          }
        />
      ) : activeTab === 'statistics' ? (
        <StatisticsEditor
          initial={adminData.statistics}
          onDirtyChange={setDirty}
          onSave={(items) =>
            handleSaveSection('/api/admin/statistics', { items }, 'Statistics updated.')
          }
        />
      ) : activeTab === 'services' ? (
        <ServicesEditor
          initial={adminData.services}
          mediaFiles={adminData.media_files}
          onMediaChanged={loadAdminOverview}
          onDirtyChange={setDirty}
          onSave={(items) =>
            handleSaveSection('/api/admin/services', { items }, 'Services updated.')
          }
        />
      ) : activeTab === 'projects' ? (
        <ProjectsManager
          projects={adminData.projects}
          mediaFiles={adminData.media_files}
          onRefresh={refreshBoth}
          onToast={showToast}
        />
      ) : activeTab === 'skills' ? (
        <SkillsEditor
          initial={adminData.skills}
          onDirtyChange={setDirty}
          onSave={(items) =>
            handleSaveSection('/api/admin/skills', { items }, 'Skills updated.')
          }
        />
      ) : activeTab === 'process' ? (
        <ProcessEditor
          initial={adminData.work_process}
          onDirtyChange={setDirty}
          onSave={(items) =>
            handleSaveSection('/api/admin/process', { items }, 'Work process updated.')
          }
        />
      ) : activeTab === 'testimonials' ? (
        <TestimonialsEditor
          initial={adminData.testimonials}
          mediaFiles={adminData.media_files}
          onMediaChanged={loadAdminOverview}
          onDirtyChange={setDirty}
          onSave={(items) =>
            handleSaveSection(
              '/api/admin/testimonials',
              { items },
              'Testimonials updated.'
            )
          }
        />
      ) : activeTab === 'contact-config' ? (
        <ContactConfigEditor
          initial={adminData.contact_config}
          onDirtyChange={setDirty}
          onSave={(val) =>
            handleSaveSection(
              '/api/admin/contact-config',
              val,
              'Contact information updated.'
            )
          }
        />
      ) : activeTab === 'messages' ? (
        <MessagesInbox
          messages={adminData.contact_messages}
          onRefresh={loadAdminOverview}
          onToast={showToast}
        />
      ) : activeTab === 'social-links' ? (
        <SocialLinksEditor
          initial={adminData.social_links}
          onDirtyChange={setDirty}
          onSave={(items) =>
            handleSaveSection(
              '/api/admin/social-links',
              { items },
              'Social media links updated.'
            )
          }
        />
      ) : activeTab === 'settings' ? (
        <WebsiteSettingsEditor
          initial={adminData.site_settings}
          mediaFiles={adminData.media_files}
          envManaged={auth.envManaged}
          onMediaChanged={loadAdminOverview}
          onToast={showToast}
          onDirtyChange={setDirty}
          onSave={(val) =>
            handleSaveSection(
              '/api/admin/settings',
              val,
              'Website settings saved.'
            )
          }
        />
      ) : (
        <SeoSettingsEditor
          initial={adminData.site_settings}
          mediaFiles={adminData.media_files}
          onMediaChanged={loadAdminOverview}
          onDirtyChange={setDirty}
          onSave={(val) =>
            handleSaveSection('/api/admin/settings', val, 'SEO settings saved.')
          }
        />
      )}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title="Discard unsaved changes?"
        description="You have unsaved edits on this page. Leaving now will discard them."
        confirmLabel="Discard Changes"
        cancelLabel="Stay Here"
        onConfirm={() => {
          const action = pendingAction;
          setPendingAction(null);
          if (action) action();
        }}
        onCancel={() => setPendingAction(null)}
      />
    </AdminLayout>
  );
}
