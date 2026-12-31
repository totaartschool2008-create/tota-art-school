-- TOTA Art School: Admin dashboard, management profiles, admission storage and fees.
-- Authenticated role mapping used by the current static Admin login.
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null,
  active boolean not null default true,
  full_name text,
  created_at timestamptz not null default now(),
  unique(user_id, role)
);
alter table public.user_roles add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.user_roles add column if not exists role text;
alter table public.user_roles add column if not exists full_name text;
alter table public.user_roles add column if not exists active boolean not null default true;
create unique index if not exists user_roles_user_role_uidx on public.user_roles(user_id, role);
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


create table if not exists public.management_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  active boolean not null default true,
  designation text not null unique check (designation in (
    'Manager','Teacher','Staff','President','Vice President','Secretary',
    'Joint Secretary','Account Manager','Social Media Handling','Promotion',
    'Executive Member 1','Executive Member 2','Executive Member 3'
  )),
  full_name text not null,
  login_id text not null,
  email text,
  mobile text,
  personal_details text,
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.management_profiles enable row level security;
revoke all on public.management_profiles from anon, authenticated;
grant select, insert, update, delete on public.management_profiles to authenticated;
drop policy if exists management_profiles_admin_all on public.management_profiles;
create policy management_profiles_admin_all on public.management_profiles
 for all to authenticated
 using (public.is_active_admin())
 with check (public.is_active_admin());

create table if not exists public.class_fee_structure (
  id uuid primary key default gen_random_uuid(),
  session text not null,
  course text not null check (course in (
    '3 Years Course','2 Years Course','1 Year Course','6 Months Course','Final & Master Art'
  )),
  new_admission_fee numeric(10,2),
  old_student_admission_fee numeric(10,2),
  monthly_fee numeric(10,2),
  monthly_after_discount numeric(10,2),
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  unique(session, course),
  check (new_admission_fee is null or new_admission_fee >= 0),
  check (old_student_admission_fee is null or old_student_admission_fee >= 0),
  check (monthly_fee is null or monthly_fee >= 0),
  check (monthly_after_discount is null or monthly_after_discount >= 0)
);
alter table public.class_fee_structure enable row level security;
revoke all on public.class_fee_structure from anon, authenticated;
grant select on public.class_fee_structure to anon, authenticated;
grant insert, update, delete on public.class_fee_structure to authenticated;
drop policy if exists fee_structure_public_read on public.class_fee_structure;
create policy fee_structure_public_read on public.class_fee_structure
 for select to anon, authenticated using (true);
drop policy if exists fee_structure_admin_write on public.class_fee_structure;
create policy fee_structure_admin_write on public.class_fee_structure
 for all to authenticated
 using (public.is_active_admin())
 with check (public.is_active_admin());


-- Admission form persistence. Existing columns are preserved; newly required fields are added.
create table if not exists public.admission_enquiries (
  id uuid primary key default gen_random_uuid(),
  application_ref text,
  student_name text not null,
  dob date,
  gender text,
  blood_group text,
  category text,
  religion text,
  nationality text default 'Indian',
  aadhaar_number text,
  phone text,
  whatsapp_number text,
  email text,
  address text,
  session text,
  desired_class text,
  last_class text,
  last_school_name text,
  father_name text,
  mother_name text,
  guardian_name text,
  guardian_is text,
  relation text,
  annual_income text,
  course text,
  course_part text,
  photo_path text,
  signature_path text,
  guardian_signature_path text,
  student_signature_path text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);
alter table public.admission_enquiries add column if not exists application_ref text;
alter table public.admission_enquiries add column if not exists nationality text default 'Indian';
alter table public.admission_enquiries add column if not exists desired_class text;
alter table public.admission_enquiries add column if not exists last_class text;
alter table public.admission_enquiries add column if not exists last_school_name text;
alter table public.admission_enquiries add column if not exists course_part text;
alter table public.admission_enquiries add column if not exists photo_path text;
alter table public.admission_enquiries add column if not exists guardian_signature_path text;
alter table public.admission_enquiries add column if not exists student_signature_path text;
alter table public.admission_enquiries enable row level security;
grant insert on public.admission_enquiries to anon, authenticated;
grant select, update, delete on public.admission_enquiries to authenticated;
drop policy if exists admission_public_insert on public.admission_enquiries;
create policy admission_public_insert on public.admission_enquiries
 for insert to anon, authenticated with check (true);
drop policy if exists admission_admin_read_update on public.admission_enquiries;
create policy admission_admin_read_update on public.admission_enquiries
 for all to authenticated using (public.is_active_admin())
 with check (public.is_active_admin());

-- Admission images are private. Anonymous visitors may upload only to this bucket;
-- they cannot list/read objects. The application stores the object path in the row.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('admission-documents','admission-documents',false,2097152,array['image/jpeg'])
on conflict(id) do update set public=false,file_size_limit=2097152,allowed_mime_types=array['image/jpeg'];
drop policy if exists admission_photo_insert on storage.objects;
create policy admission_photo_insert on storage.objects
 for insert to anon, authenticated
 with check (bucket_id='admission-documents' and (storage.foldername(name))[1]='admissions');
drop policy if exists admission_photo_admin_read on storage.objects;
create policy admission_photo_admin_read on storage.objects
 for select to authenticated
 using (bucket_id='admission-documents' and public.is_active_admin());

-- Publicly displayable management headshots; only verified Admins can upload/change.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('management-profiles','management-profiles',true,2097152,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=2097152,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists management_photo_admin_insert on storage.objects;
create policy management_photo_admin_insert on storage.objects
 for insert to authenticated
 with check (bucket_id='management-profiles' and public.is_active_admin());
drop policy if exists management_photo_admin_update on storage.objects;
create policy management_photo_admin_update on storage.objects
 for update to authenticated
 using (bucket_id='management-profiles' and public.is_active_admin())
 with check (bucket_id='management-profiles' and public.is_active_admin());

-- Public bucket images are readable via their public URLs. Passwords are never stored here.

drop policy if exists management_profiles_self_read on public.management_profiles;
create policy management_profiles_self_read on public.management_profiles
 for select to authenticated using (auth_user_id = auth.uid() and active = true);
