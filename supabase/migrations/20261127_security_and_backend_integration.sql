-- =============================================================================
-- PlaceMate AI — Security & Backend Integration Migration
-- Safe to run on an existing Supabase database (idempotent, preserves all data).
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Helper Function: Check Admin Role without RLS recursion
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- -----------------------------------------------------------------------------
-- 2. Profiles Table Hardening & Role-Escalation Protection
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  branch text,
  roll_no text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- IMPORTANT: Must be SECURITY INVOKER so current_user reflects the calling role
-- ('authenticated', 'anon', 'service_role', 'postgres', etc.) rather than the
-- function definer. Also explicitly rejects any authenticated non-admin JWT.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_jwt_role text := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), '');
begin
  if new.role is distinct from old.role then
    if current_user not in ('postgres', 'service_role', 'supabase_admin')
       and not public.is_admin() then
      raise exception 'Insufficient privileges to modify user role';
    end if;

    -- Even if invoked in a nested context, block standard authenticated JWTs unless admin
    if v_jwt_role = 'authenticated' and not public.is_admin() then
      raise exception 'Insufficient privileges to modify user role';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_prevent_profile_role_escalation on public.profiles;
create trigger trg_prevent_profile_role_escalation
  before update on public.profiles
  for each row
  execute function public.prevent_profile_role_escalation();

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin()
    or (
      auth.uid() = id
      and role = 'student'
    )
  );

drop policy if exists "Admins can insert profiles" on public.profiles;
create policy "Admins can insert profiles"
  on public.profiles for insert
  to authenticated
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 3. Students Table Hardening (link auth user_id + protect academic/status fields)
-- -----------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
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

alter table public.students
  add column if not exists user_id uuid references auth.users (id) on delete set null;

create index if not exists idx_students_user_id on public.students (user_id);

alter table public.students enable row level security;

-- Prevent students from modifying admin-managed academic or placement status fields
create or replace function public.prevent_student_protected_field_updates()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_jwt_role text := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), '');
begin
  if (
    current_user not in ('postgres', 'service_role', 'supabase_admin')
    or v_jwt_role = 'authenticated'
  ) and not public.is_admin() then
    if new.user_id is distinct from old.user_id
       or new.roll_no is distinct from old.roll_no
       or new.email is distinct from old.email
       or new.branch is distinct from old.branch
       or new.semester is distinct from old.semester
       or new.cgpa is distinct from old.cgpa
       or new.backlogs is distinct from old.backlogs
       or new.status is distinct from old.status then
      raise exception 'Students cannot modify protected academic or placement status fields';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_prevent_student_protected_field_updates on public.students;
create trigger trg_prevent_student_protected_field_updates
  before update on public.students
  for each row
  execute function public.prevent_student_protected_field_updates();

drop policy if exists "Authenticated users can read students" on public.students;
drop policy if exists "Admins can manage students" on public.students;
drop policy if exists "Students can read own record" on public.students;
drop policy if exists "Students can update own skills" on public.students;
drop policy if exists "Students can update own profile details" on public.students;

create policy "Admins can manage students"
  on public.students for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Students can read own record"
  on public.students for select
  to authenticated
  using (
    user_id = auth.uid()
    or (
      user_id is null
      and lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

create policy "Students can update own profile details"
  on public.students for update
  to authenticated
  using (
    user_id = auth.uid()
    or (
      user_id is null
      and lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  )
  with check (
    user_id = auth.uid()
    or (
      user_id is null
      and lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

-- -----------------------------------------------------------------------------
-- 4. Automatic Profile & Student Creation Trigger on Signup
-- Always forces role = 'student' regardless of client-supplied metadata.
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_branch text;
  v_roll_no text;
begin
  v_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(coalesce(new.email, 'Student'), '@', 1)
  );
  v_branch := coalesce(nullif(trim(upper(new.raw_user_meta_data ->> 'branch')), ''), 'CSE');
  v_roll_no := nullif(trim(upper(new.raw_user_meta_data ->> 'roll_no')), '');

  insert into public.profiles (id, full_name, role, branch, roll_no)
  values (new.id, v_full_name, 'student', v_branch, v_roll_no)
  on conflict (id) do nothing;

  if exists (
    select 1 from public.students
    where lower(email) = lower(new.email)
      and user_id is null
  ) then
    update public.students
    set user_id = new.id,
        name = coalesce(nullif(name, ''), v_full_name),
        updated_at = now()
    where lower(email) = lower(new.email)
      and user_id is null;
  elsif not exists (
    select 1 from public.students where lower(email) = lower(new.email)
  ) then
    insert into public.students (user_id, roll_no, name, email, branch, semester, cgpa, backlogs, status)
    values (
      new.id,
      coalesce(v_roll_no, 'REG-' || upper(substr(replace(new.id::text, '-', ''), 1, 8))),
      v_full_name,
      new.email,
      v_branch,
      7,
      0.00,
      0,
      'Eligible'
    )
    on conflict (roll_no) do update
      set user_id = coalesce(public.students.user_id, excluded.user_id),
          updated_at = now();
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 5. Saved / Bookmarked Companies (User-scoped RLS)
-- -----------------------------------------------------------------------------
create table if not exists public.saved_companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  company_slug text not null,
  created_at timestamptz not null default now(),
  unique (user_id, company_slug)
);

alter table public.saved_companies enable row level security;

drop policy if exists "Users manage their own saved companies" on public.saved_companies;
create policy "Users manage their own saved companies"
  on public.saved_companies for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 6. Placement Drives (Read for authenticated, Write for Admins only)
-- -----------------------------------------------------------------------------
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

drop policy if exists "Authenticated users can view placement drives" on public.placement_drives;
drop policy if exists "Admins can manage placement drives" on public.placement_drives;

create policy "Authenticated users can view placement drives"
  on public.placement_drives for select
  to authenticated
  using (true);

create policy "Admins can manage placement drives"
  on public.placement_drives for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 7. Applications & Shortlisting Pipeline (Scoped to owner student or Admin)
-- -----------------------------------------------------------------------------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  drive_id uuid references public.placement_drives (id) on delete cascade,
  student_id uuid references public.students (id) on delete cascade,
  stage text not null default 'Applied' check (stage in ('Applied', 'Shortlisted', 'Technical Round', 'HR Round', 'Offer')),
  eligibility_match text not null default 'Eligible',
  applied_date timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'applications_drive_student_unique'
  ) then
    alter table public.applications
      add constraint applications_drive_student_unique unique (drive_id, student_id);
  end if;
end $$;

alter table public.applications enable row level security;

drop policy if exists "Authenticated users can read applications" on public.applications;
drop policy if exists "Admins can update application stages" on public.applications;
drop policy if exists "Admins can manage applications" on public.applications;
drop policy if exists "Students can read own applications" on public.applications;
drop policy if exists "Students can apply for drives" on public.applications;
drop policy if exists "Students can withdraw applied applications" on public.applications;

create policy "Admins can manage applications"
  on public.applications for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Students can read own applications"
  on public.applications for select
  to authenticated
  using (
    exists (
      select 1 from public.students s
      where s.id = applications.student_id
        and (
          s.user_id = auth.uid()
          or (
            s.user_id is null
            and lower(s.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
          )
        )
    )
  );

create policy "Students can apply for drives"
  on public.applications for insert
  to authenticated
  with check (
    stage = 'Applied'
    and exists (
      select 1 from public.placement_drives d
      where d.id = applications.drive_id
        and d.status = 'Active'
    )
    and exists (
      select 1 from public.students s
      where s.id = applications.student_id
        and (
          s.user_id = auth.uid()
          or (
            s.user_id is null
            and lower(s.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
          )
        )
    )
  );

create policy "Students can withdraw applied applications"
  on public.applications for delete
  to authenticated
  using (
    stage = 'Applied'
    and exists (
      select 1 from public.students s
      where s.id = applications.student_id
        and (
          s.user_id = auth.uid()
          or (
            s.user_id is null
            and lower(s.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
          )
        )
    )
  );

-- -----------------------------------------------------------------------------
-- 8. Platform Settings Table (Single-row institutional configuration)
-- -----------------------------------------------------------------------------
create table if not exists public.platform_settings (
  id integer primary key default 1 check (id = 1),
  batch_label text not null default '2026–27',
  min_cgpa numeric(4, 2) not null default 6.50,
  max_active_backlogs integer not null default 0,
  allow_multiple_offers boolean not null default true,
  require_resume_approval boolean not null default true,
  gemini_matcher_enabled boolean not null default true,
  gemini_resume_enabled boolean not null default true,
  gemini_eligibility_enabled boolean not null default false,
  templates jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.platform_settings enable row level security;

drop policy if exists "Authenticated users can read platform settings" on public.platform_settings;
drop policy if exists "Admins can manage platform settings" on public.platform_settings;

create policy "Authenticated users can read platform settings"
  on public.platform_settings for select
  to authenticated
  using (true);

create policy "Admins can manage platform settings"
  on public.platform_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

insert into public.platform_settings (id, batch_label, min_cgpa, max_active_backlogs)
values (1, '2026–27', 6.50, 0)
on conflict (id) do nothing;
