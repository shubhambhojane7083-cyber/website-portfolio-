-- ============================================================================
-- DEVPORTFOLIO — COMPLETE Supabase Database Setup
-- Run this ENTIRE file in: Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================================
-- Creates all normalized tables, RLS policies, triggers, indexes and the
-- public storage buckets used by the website and admin panel.
-- ============================================================================

-- Drop the legacy single-document table if it exists (replaced by normalized schema)
drop table if exists public.portfolio_db;

-- ============================================================================
-- 1. SITE SETTINGS (single row)
-- ============================================================================
create table if not exists public.site_settings (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique default 'default',
  site_name text not null default 'DEVPORTFOLIO',
  logo_text text not null default 'DEVPORTFOLIO',
  logo_image_url text not null default '',
  logo_url text not null default '',
  favicon_url text not null default '',
  accent_color text not null default '#3b82f6',
  footer_intro text not null default '',
  footer_text text not null default '',
  footer_copyright text not null default '',
  maintenance_mode boolean not null default false,
  maintenance_message text not null default '',
  page_title text not null default '',
  meta_description text not null default '',
  seo_keywords text not null default '',
  og_image_url text not null default '',
  nav_links jsonb not null default '[]'::jsonb,
  section_visibility jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 2. HERO SECTION (single row)
-- ============================================================================
create table if not exists public.hero_section (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique default 'default',
  greeting text not null default '',
  heading text not null default '',
  subtitle text not null default '',
  description text not null default '',
  profile_image text not null default '',
  portrait_alt text not null default '',
  caption_title text not null default '',
  caption_location text not null default '',
  availability_status text not null default '',
  primary_button_text text not null default '',
  primary_button_link text not null default '',
  secondary_button_text text not null default '',
  secondary_button_link text not null default '',
  show_availability boolean not null default true,
  show_portrait boolean not null default true,
  show_socials boolean not null default true,
  show_secondary_button boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 3. ABOUT SECTION (single row)
-- ============================================================================
create table if not exists public.about_section (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique default 'default',
  eyebrow text not null default '',
  heading text not null default '',
  introduction text not null default '',
  biography text not null default '',
  experience_description text not null default '',
  profile_image text not null default '',
  editable_note text not null default '',
  marquee_items jsonb not null default '[]'::jsonb,
  achievements jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 4. STATISTICS
-- ============================================================================
create table if not exists public.statistics (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique,
  title text not null default '',
  numeric_value text not null default '',
  suffix text not null default '',
  label text not null default '',
  note text not null default '',
  icon text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_statistics_order on public.statistics (display_order) where is_active;

-- ============================================================================
-- 5. SERVICES
-- ============================================================================
create table if not exists public.services (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique,
  title text not null default '',
  number text not null default '',
  description text not null default '',
  deliverables text not null default '',
  icon text not null default '',
  category text not null default '',
  image_url text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_services_order on public.services (display_order) where is_active;

-- ============================================================================
-- 6. PROJECTS
-- ============================================================================
create table if not exists public.projects (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique,
  slug text not null unique,
  title text not null default '',
  subtitle text not null default '',
  category text not null default '',
  year text not null default '',
  short_description text not null default '',
  full_description text not null default '',
  thumbnail_image text not null default '',
  gallery_images jsonb not null default '[]'::jsonb,
  highlights jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  image_alt text not null default '',
  visual_type text not null default 'image',
  live_demo_url text not null default '',
  source_code_url text not null default '',
  is_placeholder_links boolean not null default false,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  status text not null default 'published',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_projects_published on public.projects (is_published, display_order);
create index if not exists idx_projects_category on public.projects (category);
create index if not exists idx_projects_featured on public.projects (is_featured) where is_featured;

-- ============================================================================
-- 7. SKILLS
-- ============================================================================
create table if not exists public.skills (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique,
  name text not null default '',
  category text not null default '',
  proficiency_level integer not null default 0,
  level_label text not null default '',
  icon text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_skills_order on public.skills (display_order) where is_active;

-- ============================================================================
-- 8. WORK PROCESS
-- ============================================================================
create table if not exists public.work_process (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique,
  number text not null default '',
  title text not null default '',
  summary text not null default '',
  detail text not null default '',
  icon text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_process_order on public.work_process (display_order) where is_active;

-- ============================================================================
-- 9. TESTIMONIALS
-- ============================================================================
create table if not exists public.testimonials (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique,
  name text not null default '',
  role text not null default '',
  company text not null default '',
  avatar_url text not null default '',
  initials text not null default '',
  accent_class text not null default '',
  rating integer not null default 5,
  quote text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_testimonials_order on public.testimonials (display_order) where is_active;

-- ============================================================================
-- 10. CONTACT INFO (single row — form config + public contact details)
-- ============================================================================
create table if not exists public.contact_info (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique default 'default',
  heading text not null default '',
  description text not null default '',
  email text not null default '',
  phone text not null default '',
  location text not null default '',
  availability_status text not null default '',
  project_types jsonb not null default '[]'::jsonb,
  budget_ranges jsonb not null default '[]'::jsonb,
  form_labels jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 11. CONTACT MESSAGES (private — visitors can INSERT only, never read)
-- ============================================================================
create table if not exists public.contact_messages (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique,
  full_name text not null,
  email text not null,
  project_type text not null default '',
  budget_range text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_messages_created on public.contact_messages (created_at desc);
create index if not exists idx_messages_unread on public.contact_messages (is_read) where not is_read;

-- ============================================================================
-- 12. SOCIAL LINKS
-- ============================================================================
create table if not exists public.social_links (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique,
  platform text not null default '',
  label text not null default '',
  username text not null default '',
  url text not null default '',
  icon text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_social_order on public.social_links (display_order) where is_active;

-- ============================================================================
-- 13. MEDIA FILES (library metadata; binaries live in Storage buckets)
-- ============================================================================
create table if not exists public.media_files (
  uid uuid primary key default gen_random_uuid(),
  id text not null unique,
  filename text not null unique,
  url text not null default '',
  original_name text not null default '',
  mime_type text not null default '',
  size_bytes bigint not null default 0,
  bucket text not null default 'website-assets',
  uploaded_at timestamptz not null default now()
);
create index if not exists idx_media_uploaded on public.media_files (uploaded_at desc);

-- ============================================================================
-- 14. UPDATED_AT TRIGGER
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
  trg text;
begin
  foreach t in array array[
    'site_settings','hero_section','about_section','services','projects',
    'skills','work_process','testimonials','contact_info','social_links'
  ]
  loop
    trg := 'trg_' || t || '_updated_at';
    execute format('drop trigger if exists %I on public.%I', trg, t);
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      trg, t
    );
  end loop;
end $$;

-- ============================================================================
-- 15. ROW LEVEL SECURITY
-- ============================================================================
alter table public.site_settings enable row level security;
alter table public.hero_section enable row level security;
alter table public.about_section enable row level security;
alter table public.statistics enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.work_process enable row level security;
alter table public.testimonials enable row level security;
alter table public.contact_info enable row level security;
alter table public.contact_messages enable row level security;
alter table public.social_links enable row level security;
alter table public.media_files enable row level security;

-- Helper: is the caller an admin? (Supabase Auth JWT app_metadata.role = 'admin')
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- ---------------- PUBLIC READ POLICIES ----------------
drop policy if exists "public read site_settings" on public.site_settings;
create policy "public read site_settings" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "public read hero" on public.hero_section;
create policy "public read hero" on public.hero_section
  for select to anon, authenticated using (is_active);

drop policy if exists "public read about" on public.about_section;
create policy "public read about" on public.about_section
  for select to anon, authenticated using (is_active);

drop policy if exists "public read statistics" on public.statistics;
create policy "public read statistics" on public.statistics
  for select to anon, authenticated using (is_active);

drop policy if exists "public read services" on public.services;
create policy "public read services" on public.services
  for select to anon, authenticated using (is_active);

drop policy if exists "public read projects" on public.projects;
create policy "public read projects" on public.projects
  for select to anon, authenticated using (is_published);

drop policy if exists "public read skills" on public.skills;
create policy "public read skills" on public.skills
  for select to anon, authenticated using (is_active);

drop policy if exists "public read work_process" on public.work_process;
create policy "public read work_process" on public.work_process
  for select to anon, authenticated using (is_active);

drop policy if exists "public read testimonials" on public.testimonials;
create policy "public read testimonials" on public.testimonials
  for select to anon, authenticated using (is_active);

drop policy if exists "public read contact_info" on public.contact_info;
create policy "public read contact_info" on public.contact_info
  for select to anon, authenticated using (true);

drop policy if exists "public read social_links" on public.social_links;
create policy "public read social_links" on public.social_links
  for select to anon, authenticated using (is_active);

drop policy if exists "public read media_files" on public.media_files;
create policy "public read media_files" on public.media_files
  for select to anon, authenticated using (true);

-- Contact messages: visitors may INSERT, never read/update/delete.
drop policy if exists "public insert contact_messages" on public.contact_messages;
create policy "public insert contact_messages" on public.contact_messages
  for insert to anon, authenticated with check (true);

-- ---------------- ADMIN POLICIES (Supabase Auth role = 'admin') ----------------
-- The backend uses the service_role key which bypasses RLS; these policies
-- protect the tables if they are ever accessed directly with a user JWT.
do $$
declare
  t text;
  pol text;
begin
  foreach t in array array[
    'site_settings','hero_section','about_section','statistics','services',
    'projects','skills','work_process','testimonials','contact_info',
    'contact_messages','social_links','media_files'
  ]
  loop
    pol := 'admin all ' || t;
    execute format('drop policy if exists %I on public.%I', pol, t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      pol, t
    );
  end loop;
end $$;

-- ============================================================================
-- 16. STORAGE BUCKETS (public read; writes only via backend service key)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit)
values
  ('profile-images',  'profile-images',  true, 4194304),
  ('project-images',  'project-images',  true, 4194304),
  ('service-images',  'service-images',  true, 4194304),
  ('website-assets',  'website-assets',  true, 4194304)
on conflict (id) do nothing;

do $$
declare
  b text;
  pol text;
begin
  foreach b in array array['profile-images','project-images','service-images','website-assets']
  loop
    pol := b || ' public read';
    execute format('drop policy if exists %I on storage.objects', pol);
    execute format(
      'create policy %I on storage.objects for select to anon, authenticated using (bucket_id = %L)',
      pol, b
    );
  end loop;
end $$;

-- ============================================================================
-- 17. TABLE GRANTS (required for PostgREST / Supabase API access)
--     RLS policies control WHICH rows; these GRANTs control WHETHER the
--     API roles may touch the tables at all.
-- ============================================================================
grant usage on schema public to anon, authenticated, service_role;

-- Backend (service_role) can do everything
grant all on all tables in schema public to service_role;

-- Authenticated admins: full access — row access still gated by RLS policies
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Anonymous visitors: read-only on public content tables, insert-only on messages
grant select on
  public.site_settings, public.hero_section, public.about_section,
  public.statistics, public.services, public.projects, public.skills,
  public.work_process, public.testimonials, public.contact_info,
  public.social_links, public.media_files
  to anon;
grant insert on public.contact_messages to anon;

-- Keep future tables accessible to the API roles automatically
alter default privileges in schema public
  grant all on tables to service_role;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;

-- ============================================================================
-- DONE. Next: set env vars (see .env.example) and start the server.
-- The backend seeds default content automatically on first boot.
-- ============================================================================
