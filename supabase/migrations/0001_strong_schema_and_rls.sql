-- Strong TV Guide — Production Schema, RLS Policies, Realtime & Seed
-- Schedule information ONLY (no streaming URLs, no playback tables/columns).

create extension if not exists "pgcrypto";

-- 1. Categories (Sports, Movies, Series, Kids — owner can add extras; NO News by default)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key <> 'news'),
  name_ar text not null,
  name_en text not null,
  color text not null default '#E50914',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Channels (STRONG HD 1 .. STRONG HD 44, unassigned category initially)
create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  number int not null unique check (number between 1 and 44),
  slug text not null unique,
  name_en text not null,
  name_ar text not null,
  category_id uuid references public.categories(id) on delete set null,
  category_key text check (category_key is null or category_key <> 'news'),
  logo_url text,
  short_desc_ar text,
  short_desc_en text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 3. Developer / Host Profiles & Roles (login via dev_number + password)
create table if not exists public.host_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dev_number text not null unique,
  name text not null,
  email text not null unique,
  role text not null check (role in ('super_admin', 'host')),
  assigned_channels int[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Programs (stored in UTC timestamptz, displayed in Africa/Cairo or viewer local)
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.channels(id) on delete cascade,
  channel_number int not null check (channel_number between 1 and 44),
  title_ar text not null,
  title_en text not null,
  description text,
  type text not null default 'show' check (type in ('match', 'movie', 'series', 'show', 'kids', 'general')),
  start_at timestamptz not null,
  end_at timestamptz not null,
  poster_url text,
  tags text[] not null default '{}',
  is_live boolean not null default false,
  is_repeat boolean not null default false,
  rating text,
  extra jsonb,
  status text not null default 'published' check (status in ('draft', 'published')),
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint programs_valid_range check (end_at > start_at)
);

create index if not exists idx_programs_channel_start on public.programs(channel_id, start_at);
create index if not exists idx_programs_start_end on public.programs(start_at, end_at);

-- 5. On-Now Manual Overrides
create table if not exists public.now_overrides (
  channel_id uuid primary key references public.channels(id) on delete cascade,
  channel_number int not null check (channel_number between 1 and 44),
  program_id uuid references public.programs(id) on delete set null,
  free_text_ar text,
  free_text_en text,
  ends_at timestamptz not null,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 6. Announcements / Broadcast Alerts
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title_ar text not null,
  title_en text not null,
  body_ar text,
  body_en text,
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

-- 7. Network / White-Label Settings
create table if not exists public.settings (
  id text primary key default 'global',
  network_name text not null default 'Strong',
  primary_color text not null default '#E50914',
  secondary_color text not null default '#0062A1',
  logo_url text,
  splash_text_ar text not null default 'دليلك السريع لمواعيد البرامج والمباريات',
  splash_text_en text not null default 'Your quick guide to programs and matches',
  timezone text not null default 'Africa/Cairo',
  max_hosts int not null default 6 check (max_hosts between 2 and 20),
  contact_url text,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 8. Audit Log
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor uuid references auth.users(id) on delete set null,
  actor_email text,
  action text not null,
  entity text not null,
  entity_id text not null,
  before_data jsonb,
  after_data jsonb,
  at timestamptz not null default now()
);

create index if not exists idx_audit_log_at on public.audit_log(at desc);

-- Helper functions for RLS (SECURITY DEFINER)
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.host_profiles
    where user_id = auth.uid()
      and role = 'super_admin'
      and is_active = true
  );
$$;

create or replace function public.can_manage_channel(ch_num int)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.host_profiles
    where user_id = auth.uid()
      and is_active = true
      and (
        role = 'super_admin'
        or ch_num = any(assigned_channels)
      )
  );
$$;

-- Enable RLS on every table
alter table public.categories enable row level security;
alter table public.channels enable row level security;
alter table public.host_profiles enable row level security;
alter table public.programs enable row level security;
alter table public.now_overrides enable row level security;
alter table public.announcements enable row level security;
alter table public.settings enable row level security;
alter table public.audit_log enable row level security;

-- Viewers (anon + authenticated): strictly read-only policies
create policy "categories_select_all" on public.categories
  for select using (true);

create policy "channels_select_active" on public.channels
  for select using (is_active = true or public.is_super_admin());

create policy "programs_select_published_or_editor" on public.programs
  for select using (status = 'published' or public.can_manage_channel(channel_number));

create policy "now_overrides_select_all" on public.now_overrides
  for select using (true);

create policy "announcements_select_active" on public.announcements
  for select using (is_active = true or public.is_super_admin());

create policy "settings_select_all" on public.settings
  for select using (true);

-- Developer / Host policies: strictly scoped to assigned channels
create policy "programs_insert_assigned" on public.programs
  for insert with check (public.can_manage_channel(channel_number));

create policy "programs_update_assigned" on public.programs
  for update using (public.can_manage_channel(channel_number))
  with check (public.can_manage_channel(channel_number));

create policy "programs_delete_assigned" on public.programs
  for delete using (public.can_manage_channel(channel_number));

create policy "now_overrides_write_assigned" on public.now_overrides
  for all using (public.can_manage_channel(channel_number))
  with check (public.can_manage_channel(channel_number));

-- Super Admin policies
create policy "categories_super_admin_all" on public.categories
  for all using (public.is_super_admin()) with check (public.is_super_admin());

create policy "channels_super_admin_all" on public.channels
  for all using (public.is_super_admin()) with check (public.is_super_admin());

create policy "host_profiles_select_self_or_super" on public.host_profiles
  for select using (user_id = auth.uid() or public.is_super_admin());

create policy "host_profiles_super_admin_write" on public.host_profiles
  for all using (public.is_super_admin()) with check (public.is_super_admin());

create policy "announcements_super_admin_all" on public.announcements
  for all using (public.is_super_admin()) with check (public.is_super_admin());

create policy "settings_super_admin_all" on public.settings
  for all using (public.is_super_admin()) with check (public.is_super_admin());

create policy "audit_log_select_super_admin" on public.audit_log
  for select using (public.is_super_admin());

create policy "audit_log_insert_authenticated" on public.audit_log
  for insert with check (auth.uid() is not null);

-- Seed initial categories (NO News)
insert into public.categories (key, name_ar, name_en, color, sort_order) values
  ('sports', 'رياضة', 'Sports', '#006C49', 1),
  ('movies', 'أفلام', 'Movies', '#7C3AED', 2),
  ('series', 'مسلسلات', 'Series', '#0062A1', 3),
  ('kids', 'أطفال', 'Kids', '#D97706', 4)
on conflict (key) do nothing;

-- Seed 44 channels STRONG HD 1 .. STRONG HD 44 (unassigned category initially)
insert into public.channels (number, slug, name_en, name_ar, category_id, category_key, is_active, sort_order)
select
  n,
  'strong-hd-' || n,
  'STRONG HD ' || n,
  'STRONG HD ' || n,
  null,
  null,
  true,
  n
from generate_series(1, 44) as n
on conflict (number) do nothing;

-- Seed default settings
insert into public.settings (id, network_name, primary_color, secondary_color, timezone, max_hosts, is_active)
values ('global', 'Strong', '#E50914', '#0062A1', 'Africa/Cairo', 6, true)
on conflict (id) do nothing;

-- Seed initial announcement
insert into public.announcements (title_ar, title_en, body_ar, body_en, is_active)
values (
  'مرحباً بكم في دليل قنوات Strong الرسمي',
  'Welcome to the official Strong TV Guide',
  'تابع مواعيد عرض جميع البرامج والمباريات على قنوات STRONG HD من 1 إلى 44 بتوقيت القاهرة.',
  'Follow broadcast schedules across STRONG HD 1 through 44 in Cairo time.',
  true
);

-- Enable Realtime for live viewer updates
alter publication supabase_realtime add table public.channels, public.programs, public.announcements, public.settings;
