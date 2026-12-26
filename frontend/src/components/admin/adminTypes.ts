export type AdminTabId =
  | 'overview'
  | 'hero'
  | 'about'
  | 'statistics'
  | 'services'
  | 'projects'
  | 'skills'
  | 'process'
  | 'testimonials'
  | 'contact-config'
  | 'messages'
  | 'social-links'
  | 'settings'
  | 'seo';

export const ADMIN_TAB_PATHS: Record<AdminTabId, string> = {
  overview: '/admin',
  hero: '/admin/hero',
  about: '/admin/about',
  statistics: '/admin/statistics',
  services: '/admin/services',
  projects: '/admin/projects',
  skills: '/admin/skills',
  process: '/admin/process',
  testimonials: '/admin/testimonials',
  'contact-config': '/admin/contact',
  messages: '/admin/messages',
  'social-links': '/admin/social',
  settings: '/admin/settings',
  seo: '/admin/seo',
};

export function resolveAdminTabFromPath(pathname: string): AdminTabId {
  const normalized = pathname.replace(/\/+$/, '') || '/admin';
  const entry = (Object.entries(ADMIN_TAB_PATHS) as Array<[AdminTabId, string]>).find(
    ([, path]) => path === normalized
  );
  return entry ? entry[0] : 'overview';
}

export const INPUT_CLASS =
  'w-full rounded-lg bg-[#09090b] border border-white/[0.12] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500';

export const LABEL_CLASS =
  'block text-xs font-medium text-zinc-300 mb-1.5';

export const PRIMARY_BTN_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400';

export const SECONDARY_BTN_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.07] hover:border-white/[0.2] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400';

export const DANGER_BTN_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400';

export const SECTION_CARD_CLASS =
  'rounded-xl border border-white/[0.08] bg-[#101014] p-5 sm:p-6';

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
