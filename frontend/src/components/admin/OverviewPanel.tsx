import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FolderKanban,
  Mail,
  MessageSquareQuote,
  Plus,
  Settings,
} from 'lucide-react';
import type { PortfolioAdminData } from '../../../../shared/portfolioTypes';
import {
  PRIMARY_BTN_CLASS,
  SECONDARY_BTN_CLASS,
  SECTION_CARD_CLASS,
  formatRelativeDate,
  type AdminTabId,
} from './adminTypes';

interface OverviewPanelProps {
  adminData: PortfolioAdminData;
  onNavigateTab: (tab: AdminTabId) => void;
}

export function OverviewPanel({ adminData, onNavigateTab }: OverviewPanelProps) {
  const { stats, contact_messages, site_settings } = adminData;
  const recentMessages = contact_messages.slice(0, 5);
  const visibleSectionsCount = Object.values(
    site_settings.sectionVisibility
  ).filter(Boolean).length;
  const totalSectionsCount = Object.keys(site_settings.sectionVisibility).length;

  const kpis = [
    {
      label: 'Total Projects',
      value: String(stats.totalProjects),
      detail: `${stats.draftProjects} draft`,
      icon: FolderKanban,
    },
    {
      label: 'Published Projects',
      value: String(stats.publishedProjects),
      detail: 'Live on portfolio',
      icon: CheckCircle2,
    },
    {
      label: 'Total Services',
      value: String(stats.totalServices),
      detail: `${stats.visibleServices} visible`,
      icon: Briefcase,
    },
    {
      label: 'Total Testimonials',
      value: String(stats.totalTestimonials),
      detail: 'Client reviews',
      icon: MessageSquareQuote,
    },
    {
      label: 'Contact Messages',
      value: String(stats.totalMessages),
      detail: `${stats.unreadMessages} unread`,
      icon: Mail,
    },
    {
      label: 'Website Content Status',
      value: site_settings.maintenanceMode ? 'Paused' : 'Live',
      detail: `${visibleSectionsCount}/${totalSectionsCount} sections visible`,
      icon: Settings,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-white tracking-[-0.02em]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage your live portfolio content, projects, and client inquiries from one workspace.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('projects')}
            className={PRIMARY_BTN_CLASS}
          >
            <Plus className="h-4 w-4" />
            <span>Manage Projects</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('hero')}
            className={SECONDARY_BTN_CLASS}
          >
            <span>Edit Hero</span>
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className={SECTION_CARD_CLASS}>
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-medium text-zinc-400">{item.label}</p>
                <Icon className="h-4 w-4 text-zinc-500 shrink-0" />
              </div>
              <p className="mt-3 font-display text-3xl font-semibold text-white tabular-nums tracking-tight">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-zinc-500 tabular-nums">{item.detail}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Recent Contact Messages */}
        <section className={SECTION_CARD_CLASS + ' lg:col-span-3'}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-base font-semibold text-white">
              Recent Contact Messages
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('messages')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              <span>View Inbox</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentMessages.length === 0 ? (
            <div className="rounded-lg border border-dashed border-white/[0.1] py-10 text-center">
              <Mail className="mx-auto h-6 w-6 text-zinc-600 mb-2" />
              <p className="text-sm text-zinc-400">No inquiries yet.</p>
              <p className="mt-1 text-xs text-zinc-500">
                Submissions from your public contact form will appear here immediately.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {recentMessages.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => onNavigateTab('messages')}
                  className="flex w-full items-start justify-between gap-3 py-3 text-left transition-colors hover:bg-white/[0.02] px-2 -mx-2 rounded-lg"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-white">
                        {msg.fullName}
                      </span>
                      {!msg.read && (
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-blue-400">
                          New
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-zinc-400 mt-0.5">
                      {msg.projectType} · {msg.email}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-zinc-500 tabular-nums">
                    {formatRelativeDate(msg.createdAt)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions & Status */}
        <section className={SECTION_CARD_CLASS + ' lg:col-span-2 flex flex-col justify-between gap-6'}>
          <div>
            <h2 className="font-display text-base font-semibold text-white mb-3">
              Quick Actions
            </h2>
            <div className="space-y-2">
              {(
                [
                  { tab: 'about', label: 'Update About & Achievements' },
                  { tab: 'services', label: 'Edit Service Offerings' },
                  { tab: 'skills', label: 'Manage Skills & Levels' },
                  { tab: 'seo', label: 'Configure SEO Metadata' },
                  { tab: 'settings', label: 'Branding & Media Library' },
                ] as Array<{ tab: AdminTabId; label: string }>
              ).map((action) => (
                <button
                  key={action.tab}
                  type="button"
                  onClick={() => onNavigateTab(action.tab)}
                  className="flex w-full items-center justify-between rounded-lg border border-white/[0.08] bg-[#09090b] px-3.5 py-2.5 text-sm text-zinc-200 transition-colors hover:border-white/[0.18] hover:text-white"
                >
                  <span>{action.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-500" />
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/[0.07] pt-4 text-xs text-zinc-500 space-y-1">
            <p>
              Uploaded media assets:{' '}
              <span className="text-zinc-200 tabular-nums">{stats.totalMedia}</span>
            </p>
            <p>
              Last updated:{' '}
              <span className="text-zinc-200 tabular-nums">
                {formatRelativeDate(adminData.updatedAt) || 'Just now'}
              </span>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
