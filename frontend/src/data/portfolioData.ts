import type {
  AboutContent,
  ContactConfig,
  HeroContent,
  ProjectCategory,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  SkillItem,
  SocialLinkItem,
  StatisticItem,
  TestimonialItem,
  WorkProcessStep,
} from '../../../shared/portfolioTypes';
import { createDefaultDatabase } from '../../../shared/defaultData';

export type {
  AboutContent,
  ContactConfig,
  HeroContent,
  ProjectCategory,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  SkillItem,
  SocialLinkItem,
  StatisticItem,
  TestimonialItem,
  WorkProcessStep,
};

export type SocialLink = SocialLinkItem;
export type StatItem = StatisticItem;
export type ProcessStep = WorkProcessStep;

// Reuse the exact default seed data so public UI fallback and backend seed stay synchronized
const DEFAULT_DB = createDefaultDatabase();

export const SETTINGS_FALLBACK: SiteSettings = DEFAULT_DB.site_settings;
export const HERO_FALLBACK: HeroContent = DEFAULT_DB.hero_content;
export const ABOUT_FALLBACK: AboutContent = DEFAULT_DB.about_content;
export const CONTACT_FALLBACK: ContactConfig = DEFAULT_DB.contact_config;
export const STATS: StatisticItem[] = DEFAULT_DB.statistics;
export const SERVICES: ServiceItem[] = DEFAULT_DB.services;
export const PROJECTS: ProjectItem[] = DEFAULT_DB.projects;
export const SKILLS: SkillItem[] = DEFAULT_DB.skills;
export const PROCESS_STEPS: WorkProcessStep[] = DEFAULT_DB.work_process;
export const TESTIMONIALS: TestimonialItem[] = DEFAULT_DB.testimonials;
export const SOCIAL_LINKS: SocialLinkItem[] = DEFAULT_DB.social_links;
export const MARQUEE_ITEMS: string[] = DEFAULT_DB.about_content.marqueeItems;
export const PROJECT_TYPES: string[] = DEFAULT_DB.contact_config.projectTypes;
export const BUDGET_RANGES: string[] = DEFAULT_DB.contact_config.budgetRanges;

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Websites',
  'Applications',
  'AI Projects',
];
