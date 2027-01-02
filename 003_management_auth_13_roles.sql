-- TOTA Art School: secure authentication registry for the 13 Management designations.
-- Run after the existing user_roles table (or use this migration to create it).
create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null,
  full_name text not null,
  active boolean not null default true,
  force_password_change boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_roles_allowed_role check (role in (
    'admin','super_admin','manager','teacher','staff','president','vice_president',
    'secretary','joint_secretary','account_manager','social_media_handling','promotion',
    'executive_member_1','executive_member_2','executive_member_3'
  )),
  constraint user_roles_user_role_unique unique(user_id, role)
);

create index if not exists user_roles_user_id_idx on public.user_roles(user_id);
create index if not exists user_roles_role_active_idx on public.user_roles(role, active);

alter table public.user_roles enable row level security;
revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;

drop policy if exists "users read own role rows" on public.user_roles;
create policy "users read own role rows" on public.user_roles
  for select to authenticated using (user_id = auth.uid());

create or replace function public.is_tota_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid() and r.active = true
      and r.role in ('admin','super_admin')
  );
$$;
revoke all on function public.is_tota_admin() from public;
grant execute on function public.is_tota_admin() to authenticated;

drop policy if exists "admins read all role rows" on public.user_roles;
create policy "admins read all role rows" on public.user_roles
  for select to authenticated using (public.is_tota_admin());

-- No direct client insert/update/delete. Provisioning and changes must use the
-- manage-management-user Edge Function with the service role held server-side.
comment on table public.user_roles is 'Secure role registry. Manage through manage-management-user Edge Function only.';

-- Compatibility additions when an earlier user_roles table already exists.
alter table public.user_roles add column if not exists full_name text;
alter table public.user_roles add column if not exists active boolean not null default true;
alter table public.user_roles add column if not exists force_password_change boolean not null default true;
alter table public.user_roles add column if not exists created_at timestamptz not null default now();
alter table public.user_roles add column if not exists updated_at timestamptz not null default now();
create unique index if not exists user_roles_user_role_uidx on public.user_roles(user_id, role);
