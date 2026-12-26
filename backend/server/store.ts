import crypto from 'node:crypto';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AboutContent,
  ContactConfig,
  ContactMessage,
  HeroContent,
  MediaFile,
  PortfolioAdminData,
  PortfolioDatabase,
  PortfolioPublicData,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  SkillItem,
  SocialLinkItem,
  StatisticItem,
  TestimonialItem,
  WorkProcessStep,
} from '../../shared/portfolioTypes.ts';
import { createDefaultDatabase } from '../../shared/defaultData.ts';

// Env is read lazily (not at module top) because dotenv config runs after
// module evaluation in the ESM import graph.
function supabaseUrl(): string {
  return (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
}
function supabaseServiceKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}
function storageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET || 'website-assets';
}

let supabase: SupabaseClient | null = null;
let writeChain: Promise<void> = Promise.resolve();
let memoryCache: PortfolioDatabase | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl() && supabaseServiceKey());
}

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    const url = supabaseUrl();
    const key = supabaseServiceKey();
    if (!url || !key) {
      throw new Error(
        'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
      );
    }
    supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return supabase;
}

// ---------------------------------------------------------------------------
// ROW <-> DOMAIN MAPPERS
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;

function toSettingsRow(s: SiteSettings): Row {
  return {
    id: 'default',
    site_name: s.siteName,
    logo_text: s.logoText,
    logo_image_url: s.logoImageUrl,
    logo_url: '',
    favicon_url: s.faviconUrl,
    accent_color: s.accentColor,
    footer_intro: s.footerIntro,
    footer_text: '',
    footer_copyright: s.footerCopyright,
    maintenance_mode: s.maintenanceMode,
    maintenance_message: s.maintenanceMessage,
    page_title: s.seoTitle,
    meta_description: s.seoDescription,
    seo_keywords: s.seoKeywords,
    og_image_url: s.ogImageUrl,
    nav_links: s.navLinks,
    section_visibility: s.sectionVisibility,
  };
}

function fromSettingsRow(r: Row): SiteSettings {
  return {
    siteName: String(r.site_name ?? ''),
    logoText: String(r.logo_text ?? ''),
    logoImageUrl: String(r.logo_image_url ?? ''),
    faviconUrl: String(r.favicon_url ?? ''),
    accentColor: String(r.accent_color ?? '#3b82f6'),
    footerIntro: String(r.footer_intro ?? ''),
    footerCopyright: String(r.footer_copyright ?? ''),
    navLinks: Array.isArray(r.nav_links) ? (r.nav_links as SiteSettings['navLinks']) : [],
    sectionVisibility: {
      hero: true, stats: true, marquee: true, about: true, services: true,
      projects: true, skills: true, process: true, testimonials: true, contact: true,
      ...((r.section_visibility as object) || {}),
    },
    maintenanceMode: Boolean(r.maintenance_mode),
    maintenanceMessage: String(r.maintenance_message ?? ''),
    seoTitle: String(r.page_title ?? ''),
    seoDescription: String(r.meta_description ?? ''),
    seoKeywords: String(r.seo_keywords ?? ''),
    ogImageUrl: String(r.og_image_url ?? ''),
  };
}

function toHeroRow(h: HeroContent): Row {
  return {
    id: 'default',
    greeting: h.greeting,
    heading: h.headline,
    subtitle: '',
    description: h.description,
    profile_image: h.portraitUrl,
    portrait_alt: h.portraitAlt,
    caption_title: h.captionTitle,
    caption_location: h.captionLocation,
    availability_status: h.availability,
    primary_button_text: h.primaryButtonText,
    primary_button_link: h.primaryButtonHref,
    secondary_button_text: h.secondaryButtonText,
    secondary_button_link: h.secondaryButtonHref,
    show_availability: h.showAvailability,
    show_portrait: h.showPortrait,
    show_socials: h.showSocials,
    show_secondary_button: h.showSecondaryButton,
    is_active: true,
  };
}

function fromHeroRow(r: Row): HeroContent {
  return {
    greeting: String(r.greeting ?? ''),
    headline: String(r.heading ?? ''),
    description: String(r.description ?? ''),
    availability: String(r.availability_status ?? ''),
    portraitUrl: String(r.profile_image ?? ''),
    portraitAlt: String(r.portrait_alt ?? ''),
    captionTitle: String(r.caption_title ?? ''),
    captionSubtitle: '',
    captionLocation: String(r.caption_location ?? ''),
    primaryButtonText: String(r.primary_button_text ?? ''),
    primaryButtonHref: String(r.primary_button_link ?? ''),
    secondaryButtonText: String(r.secondary_button_text ?? ''),
    secondaryButtonHref: String(r.secondary_button_link ?? ''),
    showAvailability: r.show_availability !== false,
    showPortrait: r.show_portrait !== false,
    showSocials: r.show_socials !== false,
    showSecondaryButton: r.show_secondary_button !== false,
  };
}

function toAboutRow(a: AboutContent): Row {
  return {
    id: 'default',
    eyebrow: a.eyebrow,
    heading: a.heading,
    introduction: a.description,
    biography: a.extra,
    experience_description: a.experienceSummary,
    profile_image: a.portraitUrl,
    editable_note: a.editableNote,
    marquee_items: a.marqueeItems,
    achievements: a.achievements,
    is_active: true,
  };
}

function fromAboutRow(r: Row): AboutContent {
  return {
    eyebrow: String(r.eyebrow ?? ''),
    heading: String(r.heading ?? ''),
    description: String(r.introduction ?? ''),
    extra: String(r.biography ?? ''),
    experienceSummary: String(r.experience_description ?? ''),
    portraitUrl: String(r.profile_image ?? ''),
    editableNote: String(r.editable_note ?? ''),
    marqueeItems: Array.isArray(r.marquee_items) ? (r.marquee_items as string[]) : [],
    achievements: Array.isArray(r.achievements)
      ? (r.achievements as AboutContent['achievements'])
      : [],
  };
}

function toStatRow(s: StatisticItem): Row {
  return {
    id: s.id,
    title: s.label,
    numeric_value: s.value,
    suffix: '',
    label: s.label,
    note: s.note,
    icon: '',
    display_order: s.order,
    is_active: s.visible,
  };
}

function fromStatRow(r: Row): StatisticItem {
  return {
    id: String(r.id),
    value: String(r.numeric_value ?? r.title ?? ''),
    label: String(r.label ?? r.title ?? ''),
    note: String(r.note ?? ''),
    order: Number(r.display_order ?? 0),
    visible: r.is_active !== false,
  };
}

function toServiceRow(s: ServiceItem): Row {
  return {
    id: s.id,
    number: s.number,
    title: s.title,
    description: s.description,
    deliverables: s.deliverables,
    icon: s.icon,
    category: '',
    image_url: s.imageUrl || '',
    display_order: s.order,
    is_active: s.visible,
  };
}

function fromServiceRow(r: Row): ServiceItem {
  return {
    id: String(r.id),
    number: String(r.number ?? ''),
    title: String(r.title ?? ''),
    description: String(r.description ?? ''),
    deliverables: String(r.deliverables ?? ''),
    icon: (r.icon as ServiceItem['icon']) || 'globe',
    imageUrl: String(r.image_url ?? '') || undefined,
    order: Number(r.display_order ?? 0),
    visible: r.is_active !== false,
  };
}

function toProjectRow(p: ProjectItem): Row {
  return {
    id: p.id,
    slug: p.id,
    title: p.title,
    subtitle: p.subtitle,
    category: p.category,
    year: p.year,
    short_description: p.description,
    full_description: p.overview,
    thumbnail_image: p.image,
    gallery_images: p.additionalImages,
    highlights: p.highlights,
    tags: p.tags,
    image_alt: p.imageAlt,
    visual_type: p.visualType,
    live_demo_url: p.liveUrl,
    source_code_url: p.sourceUrl,
    is_placeholder_links: p.isPlaceholderLinks,
    is_featured: p.featured,
    is_published: p.status === 'published',
    status: p.status,
    display_order: p.order,
  };
}

function fromProjectRow(r: Row): ProjectItem {
  return {
    id: String(r.id),
    title: String(r.title ?? ''),
    subtitle: String(r.subtitle ?? ''),
    category: (r.category as ProjectItem['category']) || 'Websites',
    year: String(r.year ?? ''),
    description: String(r.short_description ?? ''),
    overview: String(r.full_description ?? ''),
    highlights: Array.isArray(r.highlights) ? (r.highlights as string[]) : [],
    tags: Array.isArray(r.tags) ? (r.tags as string[]) : [],
    image: String(r.thumbnail_image ?? ''),
    additionalImages: Array.isArray(r.gallery_images)
      ? (r.gallery_images as string[])
      : [],
    imageAlt: String(r.image_alt ?? ''),
    visualType: (r.visual_type as ProjectItem['visualType']) || 'image',
    liveUrl: String(r.live_demo_url ?? ''),
    sourceUrl: String(r.source_code_url ?? ''),
    isPlaceholderLinks: Boolean(r.is_placeholder_links),
    featured: Boolean(r.is_featured),
    status: (r.status as ProjectItem['status']) || (r.is_published ? 'published' : 'draft'),
    order: Number(r.display_order ?? 0),
  };
}

function toSkillRow(s: SkillItem): Row {
  return {
    id: s.id,
    name: s.name,
    category: s.group,
    proficiency_level: s.level,
    level_label: s.levelLabel,
    icon: s.iconKey,
    display_order: s.order,
    is_active: s.visible,
  };
}

function fromSkillRow(r: Row): SkillItem {
  return {
    id: String(r.id),
    name: String(r.name ?? ''),
    group: String(r.category ?? ''),
    level: Number(r.proficiency_level ?? 0),
    levelLabel: String(r.level_label ?? ''),
    iconKey: (r.icon as SkillItem['iconKey']) || 'html',
    order: Number(r.display_order ?? 0),
    visible: r.is_active !== false,
  };
}

function toProcessRow(p: WorkProcessStep): Row {
  return {
    id: p.id,
    number: p.number,
    title: p.title,
    summary: p.summary,
    detail: p.detail,
    icon: p.icon,
    display_order: p.order,
    is_active: p.visible,
  };
}

function fromProcessRow(r: Row): WorkProcessStep {
  return {
    id: String(r.id),
    number: String(r.number ?? ''),
    title: String(r.title ?? ''),
    summary: String(r.summary ?? ''),
    detail: String(r.detail ?? ''),
    icon: (r.icon as WorkProcessStep['icon']) || 'compass',
    order: Number(r.display_order ?? 0),
    visible: r.is_active !== false,
  };
}

function toTestimonialRow(t: TestimonialItem): Row {
  return {
    id: t.id,
    name: t.name,
    role: t.role,
    company: t.company,
    avatar_url: t.avatarUrl || '',
    initials: t.initials,
    accent_class: t.accentClass,
    rating: t.rating,
    quote: t.quote,
    display_order: t.order,
    is_active: t.visible,
  };
}

function fromTestimonialRow(r: Row): TestimonialItem {
  return {
    id: String(r.id),
    name: String(r.name ?? ''),
    role: String(r.role ?? ''),
    company: String(r.company ?? ''),
    avatarUrl: String(r.avatar_url ?? '') || undefined,
    initials: String(r.initials ?? ''),
    accentClass: String(r.accent_class ?? ''),
    rating: Number(r.rating ?? 5),
    quote: String(r.quote ?? ''),
    order: Number(r.display_order ?? 0),
    visible: r.is_active !== false,
  };
}

function toContactRow(c: ContactConfig): Row {
  return {
    id: 'default',
    heading: c.heading,
    description: c.description,
    email: c.email,
    phone: '',
    location: c.location,
    availability_status: c.availabilityStatus,
    project_types: c.projectTypes,
    budget_ranges: c.budgetRanges,
    form_labels: c.formLabels,
  };
}

function fromContactRow(r: Row): ContactConfig {
  const labels = (r.form_labels ?? {}) as Partial<ContactConfig['formLabels']>;
  return {
    heading: String(r.heading ?? ''),
    description: String(r.description ?? ''),
    email: String(r.email ?? ''),
    location: String(r.location ?? ''),
    availabilityStatus: String(r.availability_status ?? ''),
    projectTypes: Array.isArray(r.project_types) ? (r.project_types as string[]) : [],
    budgetRanges: Array.isArray(r.budget_ranges) ? (r.budget_ranges as string[]) : [],
    formLabels: {
      fullName: String(labels.fullName ?? 'Full Name'),
      email: String(labels.email ?? 'Email Address'),
      projectType: String(labels.projectType ?? 'Project Type'),
      budgetRange: String(labels.budgetRange ?? 'Budget Range'),
      message: String(labels.message ?? 'Message'),
      submitButton: String(labels.submitButton ?? 'Send Message'),
    },
  };
}

function toMessageRow(m: ContactMessage): Row {
  return {
    id: m.id,
    full_name: m.fullName,
    email: m.email,
    project_type: m.projectType,
    budget_range: m.budgetRange,
    message: m.message,
    is_read: m.read,
    created_at: m.createdAt,
  };
}

function fromMessageRow(r: Row): ContactMessage {
  return {
    id: String(r.id),
    fullName: String(r.full_name ?? ''),
    email: String(r.email ?? ''),
    projectType: String(r.project_type ?? ''),
    budgetRange: String(r.budget_range ?? ''),
    message: String(r.message ?? ''),
    createdAt: String(r.created_at ?? ''),
    read: Boolean(r.is_read),
  };
}

function toSocialRow(s: SocialLinkItem): Row {
  return {
    id: s.id,
    platform: s.platform,
    label: s.label,
    username: s.handle,
    url: s.href,
    icon: '',
    display_order: s.order,
    is_active: s.visible,
  };
}

function fromSocialRow(r: Row): SocialLinkItem {
  return {
    id: String(r.id),
    platform: (r.platform as SocialLinkItem['platform']) || 'website',
    label: String(r.label ?? ''),
    handle: String(r.username ?? ''),
    href: String(r.url ?? ''),
    order: Number(r.display_order ?? 0),
    visible: r.is_active !== false,
  };
}

function toMediaRow(m: MediaFile): Row {
  return {
    id: m.id,
    filename: m.filename,
    url: m.url,
    original_name: m.originalName,
    mime_type: m.mimeType,
    size_bytes: m.sizeBytes,
    bucket: storageBucket(),
    uploaded_at: m.uploadedAt,
  };
}

function fromMediaRow(r: Row): MediaFile {
  return {
    id: String(r.id),
    filename: String(r.filename ?? ''),
    url: String(r.url ?? ''),
    originalName: String(r.original_name ?? ''),
    mimeType: String(r.mime_type ?? ''),
    sizeBytes: Number(r.size_bytes ?? 0),
    uploadedAt: String(r.uploaded_at ?? ''),
  };
}

// ---------------------------------------------------------------------------
// SUPABASE READ / WRITE
// ---------------------------------------------------------------------------

async function fetchSingleton(table: string): Promise<Row | null> {
  const { data, error } = await getSupabaseClient()
    .from(table)
    .select('*')
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Supabase read ${table} failed: ${error.message}`);
  return (data as Row) || null;
}

async function fetchAllRows(): Promise<{
  settings: Row | null;
  hero: Row | null;
  about: Row | null;
  contact: Row | null;
  stats: Row[];
  services: Row[];
  projects: Row[];
  skills: Row[];
  process: Row[];
  testimonials: Row[];
  messages: Row[];
  socials: Row[];
  media: Row[];
}> {
  const sb = getSupabaseClient();
  const [settings, hero, about, contact, stats, services, projects, skills, process, testimonials, messages, socials, media] =
    await Promise.all([
      fetchSingleton('site_settings'),
      fetchSingleton('hero_section'),
      fetchSingleton('about_section'),
      fetchSingleton('contact_info'),
      sb.from('statistics').select('*').order('display_order'),
      sb.from('services').select('*').order('display_order'),
      sb.from('projects').select('*').order('display_order'),
      sb.from('skills').select('*').order('display_order'),
      sb.from('work_process').select('*').order('display_order'),
      sb.from('testimonials').select('*').order('display_order'),
      sb.from('contact_messages').select('*').order('created_at', { ascending: false }),
      sb.from('social_links').select('*').order('display_order'),
      sb.from('media_files').select('*').order('uploaded_at', { ascending: false }),
    ]);

  const check = (name: string, res: { error: { message: string } | null }) => {
    if (res.error) throw new Error(`Supabase read ${name} failed: ${res.error.message}`);
  };
  check('statistics', stats);
  check('services', services);
  check('projects', projects);
  check('skills', skills);
  check('work_process', process);
  check('testimonials', testimonials);
  check('contact_messages', messages);
  check('social_links', socials);
  check('media_files', media);

  return {
    settings,
    hero,
    about,
    contact,
    stats: (stats.data as Row[]) || [],
    services: (services.data as Row[]) || [],
    projects: (projects.data as Row[]) || [],
    skills: (skills.data as Row[]) || [],
    process: (process.data as Row[]) || [],
    testimonials: (testimonials.data as Row[]) || [],
    messages: (messages.data as Row[]) || [],
    socials: (socials.data as Row[]) || [],
    media: (media.data as Row[]) || [],
  };
}

function rowsToDatabase(r: Awaited<ReturnType<typeof fetchAllRows>>): PortfolioDatabase {
  const defaults = createDefaultDatabase();
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    site_settings: r.settings ? fromSettingsRow(r.settings) : defaults.site_settings,
    hero_content: r.hero ? fromHeroRow(r.hero) : defaults.hero_content,
    about_content: r.about ? fromAboutRow(r.about) : defaults.about_content,
    statistics: r.stats.length ? r.stats.map(fromStatRow) : defaults.statistics,
    services: r.services.length ? r.services.map(fromServiceRow) : defaults.services,
    projects: r.projects.length ? r.projects.map(fromProjectRow) : defaults.projects,
    skills: r.skills.length ? r.skills.map(fromSkillRow) : defaults.skills,
    work_process: r.process.length ? r.process.map(fromProcessRow) : defaults.work_process,
    testimonials: r.testimonials.length ? r.testimonials.map(fromTestimonialRow) : defaults.testimonials,
    contact_config: r.contact ? fromContactRow(r.contact) : defaults.contact_config,
    contact_messages: r.messages.map(fromMessageRow),
    social_links: r.socials.length ? r.socials.map(fromSocialRow) : defaults.social_links,
    media_files: r.media.map(fromMediaRow),
    admin_account: null,
  };
}

async function syncTable(table: string, rows: Row[]): Promise<void> {
  const sb = getSupabaseClient();
  const { data: existing, error: readErr } = await sb.from(table).select('uid');
  if (readErr) throw new Error(`Supabase sync ${table} read failed: ${readErr.message}`);
  if (existing && existing.length > 0) {
    const { error: delErr } = await sb
      .from(table)
      .delete()
      .in('uid', existing.map((r: { uid: string }) => r.uid));
    if (delErr) throw new Error(`Supabase sync ${table} delete failed: ${delErr.message}`);
  }
  if (rows.length > 0) {
    const { error: insErr } = await sb.from(table).insert(rows);
    if (insErr) throw new Error(`Supabase sync ${table} insert failed: ${insErr.message}`);
  }
}

async function persistDatabase(db: PortfolioDatabase): Promise<void> {
  await syncTable('site_settings', [toSettingsRow(db.site_settings)]);
  await syncTable('hero_section', [toHeroRow(db.hero_content)]);
  await syncTable('about_section', [toAboutRow(db.about_content)]);
  await syncTable('contact_info', [toContactRow(db.contact_config)]);
  await syncTable('statistics', db.statistics.map(toStatRow));
  await syncTable('services', db.services.map(toServiceRow));
  await syncTable('projects', db.projects.map(toProjectRow));
  await syncTable('skills', db.skills.map(toSkillRow));
  await syncTable('work_process', db.work_process.map(toProcessRow));
  await syncTable('testimonials', db.testimonials.map(toTestimonialRow));
  await syncTable('contact_messages', db.contact_messages.map(toMessageRow));
  await syncTable('social_links', db.social_links.map(toSocialRow));
  await syncTable('media_files', db.media_files.map(toMediaRow));
}

export async function initStore(): Promise<void> {
  const rows = await fetchAllRows();
  if (!rows.settings) {
    const seeded = createDefaultDatabase();
    await persistDatabase(seeded);
    memoryCache = seeded;
    return;
  }
  memoryCache = rowsToDatabase(rows);
}

export function readDatabase(): PortfolioDatabase {
  if (!memoryCache) {
    throw new Error('Store is not initialized yet.');
  }
  return memoryCache;
}

export async function updateDatabase<T>(
  mutator: (db: PortfolioDatabase) => T
): Promise<T> {
  let result!: T;
  const operation = writeChain.then(async () => {
    const db = readDatabase();
    result = mutator(db);
    db.updatedAt = new Date().toISOString();
    await persistDatabase(db);
  });
  writeChain = operation.catch(() => {
    // Keep queue alive after a rejected mutation
  });
  await operation;
  return result;
}

// ---------------------------------------------------------------------------
// PAYLOAD BUILDERS (unchanged public/admin contract)
// ---------------------------------------------------------------------------

export function buildPublicPayload(db: PortfolioDatabase): PortfolioPublicData {
  return {
    updatedAt: db.updatedAt,
    site_settings: {
      ...db.site_settings,
      navLinks: db.site_settings.navLinks.filter((n) => n.visible),
    },
    hero_content: db.hero_content,
    about_content: db.about_content,
    statistics: [...db.statistics]
      .filter((s) => s.visible)
      .sort((a, b) => a.order - b.order),
    services: [...db.services]
      .filter((s) => s.visible)
      .sort((a, b) => a.order - b.order),
    projects: [...db.projects]
      .filter((p) => p.status === 'published')
      .sort((a, b) => a.order - b.order),
    skills: [...db.skills]
      .filter((s) => s.visible)
      .sort((a, b) => a.order - b.order),
    work_process: [...db.work_process]
      .filter((step) => step.visible)
      .sort((a, b) => a.order - b.order),
    testimonials: [...db.testimonials]
      .filter((t) => t.visible)
      .sort((a, b) => a.order - b.order),
    contact_config: db.contact_config,
    social_links: [...db.social_links]
      .filter((s) => s.visible)
      .sort((a, b) => a.order - b.order),
  };
}

export function buildAdminPayload(db: PortfolioDatabase): PortfolioAdminData {
  const sortedProjects = [...db.projects].sort((a, b) => a.order - b.order);
  const publishedProjects = sortedProjects.filter(
    (p) => p.status === 'published'
  ).length;
  const sortedMessages = [...db.contact_messages].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  const unreadMessages = sortedMessages.filter((m) => !m.read).length;

  return {
    updatedAt: db.updatedAt,
    site_settings: db.site_settings,
    hero_content: db.hero_content,
    about_content: db.about_content,
    statistics: [...db.statistics].sort((a, b) => a.order - b.order),
    services: [...db.services].sort((a, b) => a.order - b.order),
    projects: sortedProjects,
    skills: [...db.skills].sort((a, b) => a.order - b.order),
    work_process: [...db.work_process].sort((a, b) => a.order - b.order),
    testimonials: [...db.testimonials].sort((a, b) => a.order - b.order),
    contact_config: db.contact_config,
    social_links: [...db.social_links].sort((a, b) => a.order - b.order),
    contact_messages: sortedMessages,
    media_files: [...db.media_files].sort((a, b) =>
      b.uploadedAt.localeCompare(a.uploadedAt)
    ),
    stats: {
      totalProjects: sortedProjects.length,
      publishedProjects,
      draftProjects: sortedProjects.length - publishedProjects,
      totalServices: db.services.length,
      visibleServices: db.services.filter((s) => s.visible).length,
      totalTestimonials: db.testimonials.length,
      totalMessages: sortedMessages.length,
      unreadMessages,
      totalMedia: db.media_files.length,
    },
  };
}

// ---------------------------------------------------------------------------
// MEDIA (Supabase Storage)
// ---------------------------------------------------------------------------

export function publicMediaUrl(filename: string): string {
  return `${supabaseUrl()}/storage/v1/object/public/${storageBucket()}/${filename}`;
}

const ALLOWED_IMAGE_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const SAFE_FILENAME_RE = /^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/;

function matchesMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP'
    );
  }
  return false;
}

export async function saveUploadedImage(params: {
  dataBase64: string;
  originalName: string;
  mimeType: string;
}): Promise<MediaFile> {
  const ext = ALLOWED_IMAGE_EXT[params.mimeType];
  if (!ext) {
    throw new Error('Only JPEG, PNG, and WebP images are supported.');
  }

  const cleanBase64 = params.dataBase64.includes(',')
    ? params.dataBase64.split(',')[1] || ''
    : params.dataBase64;
  const buffer = Buffer.from(cleanBase64, 'base64');

  const MAX_BYTES = 4 * 1024 * 1024;
  if (buffer.length === 0 || buffer.length > MAX_BYTES) {
    throw new Error('Image must be between 1 byte and 4 MB.');
  }

  if (!matchesMagicBytes(buffer, params.mimeType)) {
    throw new Error('Uploaded file content does not match its declared image type.');
  }

  const id = crypto.randomUUID();
  const filename = `${id}.${ext}`;

  const { error: uploadError } = await getSupabaseClient()
    .storage.from(storageBucket())
    .upload(filename, buffer, {
      contentType: params.mimeType,
      upsert: false,
    });
  if (uploadError) {
    throw new Error(`Supabase storage upload failed: ${uploadError.message}`);
  }

  const safeOriginal = path
    .basename(params.originalName || filename)
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 80);

  const mediaFile: MediaFile = {
    id,
    filename,
    url: publicMediaUrl(filename),
    originalName: safeOriginal,
    mimeType: params.mimeType,
    sizeBytes: buffer.length,
    uploadedAt: new Date().toISOString(),
  };

  await updateDatabase((db) => {
    db.media_files.push(mediaFile);
  });

  return mediaFile;
}

export async function deleteUploadedImage(filename: string): Promise<boolean> {
  if (!SAFE_FILENAME_RE.test(filename)) {
    return false;
  }
  await getSupabaseClient().storage.from(storageBucket()).remove([filename]);
  await updateDatabase((db) => {
    db.media_files = db.media_files.filter((m) => m.filename !== filename);
  });
  return true;
}
