export type ProjectCategory = 'All' | 'Websites' | 'Applications' | 'AI Projects';
export type ProjectStatus = 'published' | 'draft';
export type SocialPlatform = 'github' | 'linkedin' | 'instagram' | 'twitter' | 'youtube' | 'website';
export type ServiceIconKey = 'globe' | 'layout' | 'sparkles' | 'rocket' | 'smartphone' | 'refresh' | 'code' | 'layers' | 'cpu';
export type SkillIconKey =
  | 'html'
  | 'css'
  | 'js'
  | 'react'
  | 'nextjs'
  | 'tailwind'
  | 'node'
  | 'python'
  | 'supabase'
  | 'firebase'
  | 'git'
  | 'ai';
export type ProcessIconKey = 'compass' | 'pen' | 'code' | 'rocket' | 'check' | 'layers';

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  visible: boolean;
}

export interface SectionVisibility {
  hero: boolean;
  stats: boolean;
  marquee: boolean;
  about: boolean;
  services: boolean;
  projects: boolean;
  skills: boolean;
  process: boolean;
  testimonials: boolean;
  contact: boolean;
}

export interface SiteSettings {
  siteName: string;
  logoText: string;
  logoImageUrl: string;
  faviconUrl: string;
  accentColor: string;
  footerIntro: string;
  footerCopyright: string;
  navLinks: NavLinkItem[];
  sectionVisibility: SectionVisibility;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  ogImageUrl: string;
}

export interface HeroContent {
  greeting: string;
  headline: string;
  description: string;
  availability: string;
  portraitUrl: string;
  portraitAlt: string;
  captionTitle: string;
  captionSubtitle: string;
  captionLocation: string;
  primaryButtonText: string;
  primaryButtonHref: string;
  secondaryButtonText: string;
  secondaryButtonHref: string;
  showAvailability: boolean;
  showPortrait: boolean;
  showSocials: boolean;
  showSecondaryButton: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
}

export interface AboutContent {
  eyebrow: string;
  heading: string;
  description: string;
  extra: string;
  experienceSummary: string;
  portraitUrl: string;
  editableNote: string;
  marqueeItems: string[];
  achievements: AchievementItem[];
}

export interface StatisticItem {
  id: string;
  value: string;
  label: string;
  note: string;
  order: number;
  visible: boolean;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  deliverables: string;
  icon: ServiceIconKey;
  imageUrl?: string;
  order: number;
  visible: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  description: string;
  overview: string;
  highlights: string[];
  tags: string[];
  image: string;
  additionalImages: string[];
  imageAlt: string;
  visualType: 'image' | 'rolex';
  liveUrl: string;
  sourceUrl: string;
  isPlaceholderLinks: boolean;
  featured: boolean;
  status: ProjectStatus;
  order: number;
}

export interface SkillItem {
  id: string;
  name: string;
  group: string;
  level: number;
  levelLabel: string;
  iconKey: SkillIconKey;
  order: number;
  visible: boolean;
}

export interface WorkProcessStep {
  id: string;
  number: string;
  title: string;
  summary: string;
  detail: string;
  icon: ProcessIconKey;
  order: number;
  visible: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  avatarUrl?: string;
  initials: string;
  accentClass: string;
  rating: number;
  quote: string;
  order: number;
  visible: boolean;
}

export interface ContactFormLabels {
  fullName: string;
  email: string;
  projectType: string;
  budgetRange: string;
  message: string;
  submitButton: string;
}

export interface ContactConfig {
  heading: string;
  description: string;
  email: string;
  location: string;
  availabilityStatus: string;
  projectTypes: string[];
  budgetRanges: string[];
  formLabels: ContactFormLabels;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  projectType: string;
  budgetRange: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  handle: string;
  href: string;
  order: number;
  visible: boolean;
}

export interface MediaFile {
  id: string;
  filename: string;
  url: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface AdminAccountRecord {
  email: string;
  passwordHash: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioDatabase {
  version: number;
  updatedAt: string;
  site_settings: SiteSettings;
  hero_content: HeroContent;
  about_content: AboutContent;
  statistics: StatisticItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
  skills: SkillItem[];
  work_process: WorkProcessStep[];
  testimonials: TestimonialItem[];
  contact_config: ContactConfig;
  contact_messages: ContactMessage[];
  social_links: SocialLinkItem[];
  media_files: MediaFile[];
  admin_account: AdminAccountRecord | null;
}

export interface PortfolioPublicData {
  updatedAt: string;
  site_settings: SiteSettings;
  hero_content: HeroContent;
  about_content: AboutContent;
  statistics: StatisticItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
  skills: SkillItem[];
  work_process: WorkProcessStep[];
  testimonials: TestimonialItem[];
  contact_config: ContactConfig;
  social_links: SocialLinkItem[];
}

export interface PortfolioAdminData extends PortfolioPublicData {
  contact_messages: ContactMessage[];
  media_files: MediaFile[];
  stats: {
    totalProjects: number;
    publishedProjects: number;
    draftProjects: number;
    totalServices: number;
    visibleServices: number;
    totalTestimonials: number;
    totalMessages: number;
    unreadMessages: number;
    totalMedia: number;
  };
}

export interface AuthStatusResponse {
  configured: boolean;
  envManaged: boolean;
  authenticated: boolean;
  user: { email: string; name: string } | null;
}
