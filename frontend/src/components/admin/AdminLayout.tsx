import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  Briefcase,
  Cpu,
  ExternalLink,
  FolderKanban,
  GitBranch,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  SearchCheck,
  Settings,
  Share2,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { AdminTabId } from './adminTypes';

interface NavItemConfig {
  id: AdminTabId;
  label: string;
  icon: typeof LayoutDashboard;
}

const SIDEBAR_ITEMS: NavItemConfig[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'hero', label: 'Hero Section', icon: Sparkles },
  { id: 'about', label: 'About Me', icon: User },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'skills', label: 'Skills & Technologies', icon: Cpu },
  { id: 'process', label: 'Work Process', icon: GitBranch },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'contact-config', label: 'Contact Information', icon: Mail },
  { id: 'messages', label: 'Contact Messages', icon: Inbox },
  { id: 'social-links', label: 'Social Media Links', icon: Share2 },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'seo', label: 'SEO Settings', icon: SearchCheck },
];

interface AdminLayoutProps {
  siteLogoText: string;
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  onViewSite: () => void;
  onLogout: () => void;
  userEmail: string;
  userName: string;
  unreadCount: number;
  dirty: boolean;
  children: ReactNode;
}

export function AdminLayout({
  siteLogoText,
  activeTab,
  onSelectTab,
  onViewSite,
  onLogout,
  userEmail,
  userName,
  unreadCount,
  dirty,
  children,
}: AdminLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeConfig =
    SIDEBAR_ITEMS.find((item) => item.id === activeTab) || SIDEBAR_ITEMS[0];

  const handleTabClick = (tab: AdminTabId) => {
    setMobileOpen(false);
    onSelectTab(tab);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0c0c10] border-r border-white/[0.08]">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.07] px-5">
        <button
          type="button"
          onClick={() => handleTabClick('overview')}
          className="text-left focus-visible:outline-none"
        >
          <span className="block font-display text-sm font-bold tracking-tight text-white">
            {siteLogoText || 'DEVPORTFOLIO'}
          </span>
          <span className="block text-[11px] text-zinc-500">Admin Console</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5"
      >
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabClick(item.id)}
              data-testid={`admin-nav-${item.id}`}
              aria-current={active ? 'page' : undefined}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                active
                  ? 'bg-blue-600/15 text-blue-300'
                  : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-blue-400' : 'text-zinc-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'messages' && unreadCount > 0 && (
                <span className="ml-2 inline-flex min-w-[20px] items-center justify-center rounded-md bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-white/[0.07]">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onLogout();
            }}
            data-testid="admin-nav-logout"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-zinc-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-4 w-4 shrink-0 text-zinc-500" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/[0.07] px-4 py-3">
        <p className="truncate text-xs font-medium text-zinc-200">{userName}</p>
        <p className="truncate text-[11px] text-zinc-500">{userEmail}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Admin sidebar navigation"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/[0.07] bg-[#09090b]/90 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg border border-white/[0.1] p-2 text-zinc-300 hover:bg-white/[0.05]"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <span>Admin</span>
                <span>/</span>
                <span className="truncate text-zinc-300">{activeConfig.label}</span>
              </div>
              {dirty && (
                <p className="text-[11px] font-medium text-amber-400">
                  Unsaved changes
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onViewSite}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.07]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Live Site</span>
              <span className="sm:hidden">Site</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
