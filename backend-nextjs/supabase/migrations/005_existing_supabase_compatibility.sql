-- TOTA Art School compatibility migration for an EXISTING Supabase project.
-- Run this file only after reviewing the current schema. It is additive and does not drop tables/data.
create extension if not exists pgcrypto;

-- The earlier 001 migration may not have run, so create the enum safely.
do $$ begin
  create type public.app_role as enum ('admin','manager','teacher','staff','ceo','cashier','student','parents','social_media');
exception when duplicate_object then null; end $$;

-- The Next.js login endpoint reads profiles; create it if the older project has no such table.
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 username text unique not null, display_name text not null, role public.app_role not null,
 active boolean not null default true, force_password_change boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
drop policy if exists "profile self read" on public.profiles;
create policy "profile self read" on public.profiles for select to authenticated using (id=auth.uid());

-- Keep the existing user_roles table; add only missing compatible columns.
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null,
  active boolean not null default true,
  full_name text,
  phone_number text,
  created_at timestamptz not null default now(),
  unique(user_id, role)
);
alter table public.user_roles add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.user_roles add column if not exists role text;
alter table public.user_roles add column if not exists full_name text;
alter table public.user_roles add column if not exists phone_number text;
alter table public.user_roles add column if not exists active boolean not null default true;
alter table public.user_roles add column if not exists created_at timestamptz not null default now();
alter table public.user_roles enable row level security;
revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;

create or replace function public.is_active_admin()
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.user_roles
    where user_id=auth.uid() and active=true and lower(role) in ('admin','super_admin'))
$$;
revoke all on function public.is_active_admin() from public;
grant execute on function public.is_active_admin() to authenticated;
drop policy if exists user_roles_self_read on public.user_roles;
create policy user_roles_self_read on public.user_roles for select to authenticated
 using (user_id=auth.uid() or public.is_active_admin());

-- Existing staff_profiles has a legacy layout. Extend it without replacing existing columns/data.
create table if not exists public.staff_profiles (
 id uuid primary key default gen_random_uuid(), staff_type text not null default 'management',
 slot_no integer, full_name text not null default '', designation text, qualification text,
 biography text, mobile text, email text, photo_url text, active boolean not null default true,
 published boolean not null default false, sort_order integer not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.staff_profiles add column if not exists staff_type text not null default 'management';
alter table public.staff_profiles add column if not exists slot_no integer;
alter table public.staff_profiles add column if not exists full_name text not null default '';
alter table public.staff_profiles add column if not exists designation text;
alter table public.staff_profiles add column if not exists qualification text;
alter table public.staff_profiles add column if not exists biography text;
alter table public.staff_profiles add column if not exists mobile text;
alter table public.staff_profiles add column if not exists email text;
alter table public.staff_profiles add column if not exists photo_url text;
alter table public.staff_profiles add column if not exists active boolean not null default true;
alter table public.staff_profiles add column if not exists published boolean not null default false;
alter table public.staff_profiles add column if not exists sort_order integer not null default 0;
alter table public.staff_profiles add column if not exists updated_at timestamptz not null default now();
alter table public.staff_profiles add column if not exists registration_number text;
alter table public.staff_profiles enable row level security;
revoke all on public.staff_profiles from anon, authenticated;
grant select on public.staff_profiles to anon, authenticated;
drop policy if exists staff_public_published on public.staff_profiles;
create policy staff_public_published on public.staff_profiles for select to anon,authenticated using (published=true and active=true);

-- Public CMS tables absent from older deployments are created here.
create table if not exists public.school_documents (
 id uuid primary key default gen_random_uuid(), title text not null, category text not null,
 description text, file_url text not null, published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.diploma_exam_settings (
 id uuid primary key default gen_random_uuid(), title text not null unique default 'Diploma Examination',
 rules text, courses text, exam_method text, published boolean not null default false,
 updated_by uuid references auth.users(id), updated_at timestamptz not null default now()
);
create table if not exists public.affiliate_institutes (
 id uuid primary key default gen_random_uuid(), institute_name text not null, location text,
 description text, website_url text, logo_url text, published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.school_events (
 id uuid primary key default gen_random_uuid(), title text not null, details text, event_date date,
 venue text, published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.institute_applications (
 id uuid primary key default gen_random_uuid(), institute_name text not null, contact_name text not null,
 email text, mobile text not null, address text, details text, status text not null default 'new',
 created_at timestamptz not null default now()
);
create table if not exists public.student_ledger (
 id uuid primary key default gen_random_uuid(), student_id text unique not null, roll_number text unique not null,
 registration_number text unique, full_name text not null, father_name text, guardian_name text,
 course text, date_of_birth date, mobile text, email text, photo_url text, address text, session text,
 status text not null default 'active', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.document_templates (
 id uuid primary key default gen_random_uuid(), document_type text not null unique, template_name text not null,
 background_url text, config jsonb not null default '{}'::jsonb,
 updated_by uuid references auth.users(id), updated_at timestamptz not null default now()
);
create table if not exists public.generated_documents (
 id uuid primary key default gen_random_uuid(), student_id uuid references public.student_ledger(id),
 document_type text not null, document_number text, payload jsonb not null default '{}'::jsonb,
 file_url text, created_by uuid references auth.users(id), created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.public_site_settings (
 setting_key text primary key, setting_value jsonb not null default '{}'::jsonb,
 updated_by uuid references auth.users(id), updated_at timestamptz not null default now()
);
create table if not exists public.fee_payments_cashfree (
 id uuid primary key default gen_random_uuid(), student_id uuid references public.student_ledger(id),
 order_id text unique not null, cf_payment_id text, amount numeric(10,2) not null check(amount > 0),
 currency text not null default 'INR', status text not null default 'CREATED', customer_name text,
 customer_phone text, customer_email text, raw_event jsonb, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

-- Extend existing students table without replacing it.
alter table public.students add column if not exists student_id text;
alter table public.students add column if not exists roll_number text;
alter table public.students add column if not exists registration_number text;
create unique index if not exists students_student_id_uidx on public.students(student_id) where student_id is not null;
create unique index if not exists students_roll_number_uidx on public.students(roll_number) where roll_number is not null;
create unique index if not exists students_registration_number_uidx on public.students(registration_number) where registration_number is not null;

-- RLS and idempotent public-read policies for CMS tables.
alter table public.school_documents enable row level security;
alter table public.school_events enable row level security;
alter table public.affiliate_institutes enable row level security;
alter table public.diploma_exam_settings enable row level security;
alter table public.institute_applications enable row level security;
alter table public.student_ledger enable row level security;
alter table public.document_templates enable row level security;
alter table public.generated_documents enable row level security;
alter table public.public_site_settings enable row level security;
alter table public.fee_payments_cashfree enable row level security;
revoke all on public.school_documents, public.school_events, public.affiliate_institutes,
 public.institute_applications, public.student_ledger, public.document_templates, public.diploma_exam_settings,
 public.generated_documents, public.public_site_settings, public.fee_payments_cashfree from anon, authenticated;
grant select on public.school_documents, public.school_events, public.affiliate_institutes, public.diploma_exam_settings to anon, authenticated;
grant insert on public.institute_applications to anon, authenticated;
drop policy if exists docs_public_published on public.school_documents;
create policy docs_public_published on public.school_documents for select to anon,authenticated using (published=true);
drop policy if exists events_public_published on public.school_events;
create policy events_public_published on public.school_events for select to anon,authenticated using (published=true);
drop policy if exists affiliate_public_published on public.affiliate_institutes;
create policy affiliate_public_published on public.affiliate_institutes for select to anon,authenticated using (published=true);
drop policy if exists diploma_public_published on public.diploma_exam_settings;
create policy diploma_public_published on public.diploma_exam_settings for select to anon,authenticated using (published=true);
drop policy if exists institute_application_public_insert on public.institute_applications;
create policy institute_application_public_insert on public.institute_applications for insert to anon,authenticated with check (true);

-- Note: service-role APIs must enforce authenticated role checks server-side.
