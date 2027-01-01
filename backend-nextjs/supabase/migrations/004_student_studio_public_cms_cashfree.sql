-- TOTA Art School: public profiles, school CMS, student ledger, document templates and Cashfree.
create table if not exists public.staff_profiles (
 id uuid primary key default gen_random_uuid(),
 staff_type text not null check (staff_type in ('management','teaching')),
 slot_no integer not null check ((staff_type='management' and slot_no between 1 and 9) or (staff_type='teaching' and slot_no between 1 and 3)),
 full_name text not null default '',
 designation text,
 qualification text,
 biography text,
 mobile text,
 email text,
 photo_url text,
 active boolean not null default true,
 published boolean not null default false,
 sort_order integer not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(staff_type,slot_no)
);
alter table public.staff_profiles add column if not exists registration_number text;
create table if not exists public.school_documents (
 id uuid primary key default gen_random_uuid(),
 title text not null, category text not null,
 description text, file_url text not null,
 published boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.diploma_exam_settings (
 id uuid primary key default gen_random_uuid(), title text not null unique default 'Diploma Examination', rules text, courses text, exam_method text, published boolean not null default false, updated_by uuid references auth.users(id), updated_at timestamptz not null default now()
);
create table if not exists public.affiliate_institutes (
 id uuid primary key default gen_random_uuid(), institute_name text not null, location text, description text, website_url text, logo_url text, published boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.school_events (
 id uuid primary key default gen_random_uuid(),
 title text not null, details text, event_date date,
 venue text, published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.institute_applications (
 id uuid primary key default gen_random_uuid(),
 institute_name text not null, contact_name text not null,
 email text, mobile text not null, address text, details text,
 status text not null default 'new',
 created_at timestamptz not null default now()
);
create table if not exists public.student_ledger (
 id uuid primary key default gen_random_uuid(),
 student_id text unique not null,
 roll_number text unique not null,
 registration_number text unique,
 full_name text not null, father_name text,
 guardian_name text, course text, date_of_birth date,
 mobile text, email text, photo_url text, address text,
 session text, status text not null default 'active',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.document_templates (
 id uuid primary key default gen_random_uuid(),
 document_type text not null unique,
 template_name text not null,
 background_url text,
 config jsonb not null default '{}'::jsonb,
 updated_by uuid references auth.users(id),
 updated_at timestamptz not null default now()
);
create table if not exists public.generated_documents (
 id uuid primary key default gen_random_uuid(),
 student_id uuid references public.student_ledger(id),
 document_type text not null,
 document_number text,
 payload jsonb not null default '{}'::jsonb,
 file_url text,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.public_site_settings (
 setting_key text primary key,
 setting_value jsonb not null default '{}'::jsonb,
 updated_by uuid references auth.users(id),
 updated_at timestamptz not null default now()
);
create table if not exists public.fee_payments_cashfree (
 id uuid primary key default gen_random_uuid(),
 student_id uuid references public.student_ledger(id),
 order_id text unique not null,
 cf_payment_id text,
 amount numeric(10,2) not null check(amount > 0),
 currency text not null default 'INR',
 status text not null default 'CREATED',
 customer_name text, customer_phone text, customer_email text,
 raw_event jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.staff_profiles enable row level security;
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
revoke all on public.staff_profiles, public.school_documents, public.school_events, public.affiliate_institutes,
 public.institute_applications, public.student_ledger, public.document_templates, public.diploma_exam_settings,
 public.generated_documents, public.public_site_settings, public.fee_payments_cashfree
 from anon, authenticated;
grant select on public.staff_profiles, public.school_documents, public.school_events, public.affiliate_institutes, public.diploma_exam_settings to anon, authenticated;
grant insert on public.institute_applications to anon, authenticated;
create policy staff_public_published on public.staff_profiles for select to anon,authenticated using (published=true and active=true);
create policy docs_public_published on public.school_documents for select to anon,authenticated using (published=true);
create policy events_public_published on public.school_events for select to anon,authenticated using (published=true);
create policy affiliate_public_published on public.affiliate_institutes for select to anon,authenticated using (published=true);
create policy diploma_public_published on public.diploma_exam_settings for select to anon,authenticated using (published=true);
-- Admin/server APIs use the service role after checking the authenticated role.
-- Add lookup columns to the existing students table without replacing prior data.
alter table public.students add column if not exists student_id text;
alter table public.students add column if not exists roll_number text;
alter table public.students add column if not exists registration_number text;
create unique index if not exists students_student_id_uidx on public.students(student_id) where student_id is not null;
create unique index if not exists students_roll_number_uidx on public.students(roll_number) where roll_number is not null;
create unique index if not exists students_registration_number_uidx on public.students(registration_number) where registration_number is not null;

update storage.buckets set file_size_limit=12582912,allowed_mime_types=array['image/jpeg','image/png','image/webp','application/pdf'] where id='school-public';

drop policy if exists institute_application_public_insert on public.institute_applications;
create policy institute_application_public_insert on public.institute_applications
 for insert to anon, authenticated with check (true);
