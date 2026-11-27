-- PlaceMate AI PostgreSQL Schema & Row-Level Security Policies
-- Run in your Supabase SQL Editor when provisioning the backend.

create extension if not exists "pgcrypto";

-- 1. User Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  branch text,
  roll_no text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- 2. Students Registry
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  roll_no text not null unique,
  name text not null,
  email text not null unique,
  branch text not null,
  semester integer not null default 7 check (semester between 1 and 8),
  cgpa numeric(4, 2) not null default 0.00 check (cgpa >= 0 and cgpa <= 10),
  backlogs integer not null default 0 check (backlogs >= 0),
  skills text[] not null default '{}',
  status text not null default 'Eligible' check (status in ('Placed', 'Shortlisted', 'Eligible', 'Opted Out')),
  company_track text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.students enable row level security;

create policy "Authenticated users can read students"
  on public.students for select
  to authenticated
  using (true);

create policy "Admins can manage students"
  on public.students for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 3. Saved / Bookmarked Companies
create table if not exists public.saved_companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  company_slug text not null,
  created_at timestamptz not null default now(),
  unique (user_id, company_slug)
);

alter table public.saved_companies enable row level security;

create policy "Users manage their own saved companies"
  on public.saved_companies for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Placement Drives
create table if not exists public.placement_drives (
  id uuid primary key default gen_random_uuid(),
  company_slug text not null,
  company_name text not null,
  company_type text not null check (company_type in ('Product-based', 'Service-based')),
  role text not null,
  drive_date text not null,
  status text not null default 'Upcoming' check (status in ('Active', 'Upcoming', 'Completed')),
  min_cgpa numeric(4, 2) not null default 6.50,
  max_backlogs integer not null default 0,
  branches text[] not null default '{}',
  eligibility_summary text not null default '',
  overview text not null default '',
  rounds text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.placement_drives enable row level security;

create policy "Authenticated users can view placement drives"
  on public.placement_drives for select
  to authenticated
  using (true);

create policy "Admins can manage placement drives"
  on public.placement_drives for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 5. Applications & Shortlisting Pipeline
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  drive_id uuid references public.placement_drives (id) on delete cascade,
  student_id uuid references public.students (id) on delete cascade,
  stage text not null default 'Applied' check (stage in ('Applied', 'Shortlisted', 'Technical Round', 'HR Round', 'Offer')),
  eligibility_match text not null default 'Eligible',
  applied_date timestamptz not null default now()
);

alter table public.applications enable row level security;

create policy "Authenticated users can read applications"
  on public.applications for select
  to authenticated
  using (true);

create policy "Admins can update application stages"
  on public.applications for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );
