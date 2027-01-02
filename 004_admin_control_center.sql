-- Compatibility helper for projects that applied the 13-role migration only.
create or replace function public.is_active_admin()
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.user_roles where user_id=auth.uid() and active=true and lower(role) in ('admin','super_admin'))
$$;
revoke all on function public.is_active_admin() from public;
grant execute on function public.is_active_admin() to anon, authenticated;

create table if not exists public.management_profiles (
 id uuid primary key default gen_random_uuid(),
 auth_user_id uuid unique references auth.users(id) on delete set null,
 active boolean not null default true,
 designation text not null unique,
 full_name text not null,
 login_id text not null default '',
 email text,
 mobile text,
 personal_details text,
 photo_url text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.management_profiles enable row level security;
grant select,insert,update,delete on public.management_profiles to authenticated;
drop policy if exists management_profiles_admin_all on public.management_profiles;
create policy management_profiles_admin_all on public.management_profiles for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());

create table if not exists public.student_records (
 id uuid primary key default gen_random_uuid(),
 student_id text not null unique,
 roll_number text,
 full_name text not null,
 course text,
 session text,
 phone text,
 status text not null default 'active',
 notes text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.student_records enable row level security;
grant select,insert,update,delete on public.student_records to authenticated;
drop policy if exists student_records_admin_all on public.student_records;
create policy student_records_admin_all on public.student_records for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());

-- Tota Art School Admin Control Center
-- Run this migration in Supabase SQL Editor after migrations 001-003.
create extension if not exists pgcrypto;

create table if not exists public.site_content (
 id uuid primary key default gen_random_uuid(),
 category text not null check (category in ('documents','activities','workshop','exhibition','competition','settings','notices','courses','admission_process')),
 title text not null,
 body text,
 image_url text,
 sort_order integer not null default 0,
 published boolean not null default false,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
drop policy if exists site_content_public_read on public.site_content;
create policy site_content_public_read on public.site_content for select to anon, authenticated using (published = true or public.is_active_admin());
drop policy if exists site_content_admin_write on public.site_content;
create policy site_content_admin_write on public.site_content for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());

create table if not exists public.site_media (
 id uuid primary key default gen_random_uuid(),
 caption text not null,
 media_type text not null check (media_type in ('image','video')),
 media_url text not null,
 published boolean not null default false,
 sort_order integer not null default 0,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now()
);
alter table public.site_media enable row level security;
grant select on public.site_media to anon, authenticated;
grant insert, update, delete on public.site_media to authenticated;
drop policy if exists site_media_public_read on public.site_media;
create policy site_media_public_read on public.site_media for select to anon, authenticated using (published = true or public.is_active_admin());
drop policy if exists site_media_admin_write on public.site_media;
create policy site_media_admin_write on public.site_media for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());

-- Public team directory exposes only approved display fields, never login IDs or contact data.
create or replace view public.management_profiles_public as
 select designation, full_name, photo_url, personal_details
 from public.management_profiles where active = true;
grant select on public.management_profiles_public to anon, authenticated;

-- Admin-readable / editable course fee structure, with public read access.
create table if not exists public.class_fee_structure (
 id uuid primary key default gen_random_uuid(), session text not null, course text not null,
 new_admission_fee numeric(10,2), old_student_admission_fee numeric(10,2), monthly_fee numeric(10,2), monthly_after_discount numeric(10,2),
 updated_by uuid references auth.users(id), updated_at timestamptz not null default now(), unique(session,course)
);
alter table public.class_fee_structure enable row level security;
grant select on public.class_fee_structure to anon, authenticated;
grant insert, update, delete on public.class_fee_structure to authenticated;
drop policy if exists fee_structure_public_read on public.class_fee_structure;
create policy fee_structure_public_read on public.class_fee_structure for select to anon, authenticated using (true);
drop policy if exists fee_structure_admin_write on public.class_fee_structure;
create policy fee_structure_admin_write on public.class_fee_structure for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('school-gallery','school-gallery',true,10485760,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict(id) do update set public=true,file_size_limit=10485760,allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif'];
drop policy if exists school_gallery_public_read on storage.objects;
create policy school_gallery_public_read on storage.objects for select to anon, authenticated using (bucket_id='school-gallery');
drop policy if exists school_gallery_admin_insert on storage.objects;
create policy school_gallery_admin_insert on storage.objects for insert to authenticated with check (bucket_id='school-gallery' and public.is_active_admin());
drop policy if exists school_gallery_admin_update on storage.objects;
create policy school_gallery_admin_update on storage.objects for update to authenticated using (bucket_id='school-gallery' and public.is_active_admin()) with check (bucket_id='school-gallery' and public.is_active_admin());
drop policy if exists school_gallery_admin_delete on storage.objects;
create policy school_gallery_admin_delete on storage.objects for delete to authenticated using (bucket_id='school-gallery' and public.is_active_admin());


-- UPI payment references submitted by students; status must be verified by Admin.
create table if not exists public.payment_submissions (
 id uuid primary key default gen_random_uuid(),
 purpose text not null,
 payer_name text not null,
 amount numeric(10,2) not null check (amount > 0),
 utr text not null,
 upi_used text,
 phone text,
 reference text,
 status text not null default 'pending' check (status in ('pending','verified','rejected')),
 created_at timestamptz not null default now()
);
alter table public.payment_submissions enable row level security;
grant insert on public.payment_submissions to anon, authenticated;
grant select, update on public.payment_submissions to authenticated;
drop policy if exists payment_submission_public_insert on public.payment_submissions;
create policy payment_submission_public_insert on public.payment_submissions for insert to anon, authenticated with check (true);
drop policy if exists payment_submission_admin_manage on public.payment_submissions;
create policy payment_submission_admin_manage on public.payment_submissions for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());
