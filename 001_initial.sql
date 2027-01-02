create extension if not exists pgcrypto;
create type public.app_role as enum ('admin','manager','teacher','staff','ceo','cashier','student','parents','social_media');
create table public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 username text unique not null, display_name text not null, role public.app_role not null,
 active boolean not null default true, force_password_change boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.students(
 id uuid primary key default gen_random_uuid(), auth_user_id uuid unique references auth.users(id) on delete set null,
 admission_no text unique, full_name text not null, guardian_name text, guardian_user_id uuid references auth.users(id),
 phone text, course text, photo_path text, status text not null default 'pending',
 created_at timestamptz not null default now()
);
create table public.payments(
 id uuid primary key default gen_random_uuid(), reference text unique not null default ('TOTA-'||upper(substr(gen_random_uuid()::text,1,8))),
 student_id uuid references public.students(id), payer_name text not null, purpose text not null,
 amount numeric(10,2) not null check(amount>0), utr text, provider_order_id text, provider_payment_id text,
 status text not null default 'pending' check(status in ('pending','accepted','rejected')),
 verified_by uuid references auth.users(id), verified_at timestamptz, notes text, created_at timestamptz not null default now()
);
create table public.content_items(
 id uuid primary key default gen_random_uuid(), section text not null, title text not null, body text,
 image_path text, published boolean not null default false, created_by uuid references auth.users(id),
 updated_at timestamptz not null default now()
);
create table public.social_posts(
 id uuid primary key default gen_random_uuid(), platform text not null, caption text, media_path text,
 scheduled_at timestamptz, status text not null default 'draft', created_by uuid references auth.users(id),
 created_at timestamptz not null default now()
);
create table public.student_files(
 id uuid primary key default gen_random_uuid(), student_id uuid not null references public.students(id) on delete cascade,
 storage_path text not null, file_kind text not null, uploaded_by uuid references auth.users(id), created_at timestamptz default now()
);
create table public.audit_logs(
 id bigint generated always as identity primary key, actor uuid references auth.users(id), action text not null,
 target_type text, target_id text, detail jsonb, created_at timestamptz default now()
);
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.payments enable row level security;
alter table public.content_items enable row level security;
alter table public.social_posts enable row level security;
alter table public.student_files enable row level security;
alter table public.audit_logs enable row level security;
-- Client access is denied by default. Privileged operations use server-only service role after role checks.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.profiles to authenticated;
create or replace function public.current_role() returns public.app_role language sql stable security definer set search_path=public as $$
 select role from public.profiles where id=auth.uid() and active=true limit 1
$$;
create policy "profile self read" on public.profiles for select to authenticated using(id=auth.uid());
-- Private buckets; use signed URLs issued by server after role checks.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('student-private','student-private',false,5242880,array['image/jpeg','image/png','application/pdf'])
 on conflict(id) do nothing;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('school-public','school-public',true,10485760,array['image/jpeg','image/png','image/webp'])
 on conflict(id) do nothing;
