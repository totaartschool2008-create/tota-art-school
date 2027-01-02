-- Role framework extension for existing TOTA projects.
-- Run after 001_initial.sql. Existing specialist roles are retained for compatibility.
alter type public.app_role add value if not exists 'manager';
alter type public.app_role add value if not exists 'staff';

create table if not exists public.role_permission_catalog (
  permission_key text primary key,
  description text not null
);
insert into public.role_permission_catalog(permission_key,description) values
 ('dashboard.read','Open assigned dashboard'),('students.manage','Manage student records'),
 ('students.assigned.read','Read assigned students'),('students.permitted.read','Read permitted student information'),
 ('admissions.manage','Manage admissions'),('attendance.manage','Manage attendance'),('staff.manage','Manage staff records'),
 ('academics.manage','Manage academic setup'),('exams.manage','Manage examinations'),('results.manage','Manage results'),
 ('results.submit','Submit assigned student results'),('homework.manage','Manage homework and assignments'),
 ('finance.read','Read financial summaries'),('finance.manage','Manage financial records'),('finance.approvals','Approve operational finance items'),
 ('payments.submit','Submit payment records'),('payments.verify','Verify submitted payments'),('receipts.manage','Manage receipts'),
 ('reports.read','Read institutional reports'),('reports.finance','Read finance reports'),('documents.manage','Generate and manage official documents'),
 ('notices.manage','Manage notices'),('events.manage','Manage events'),('leave.approve','Review and approve leave'),
 ('leave.apply','Submit own leave applications'),('social.manage','Manage social media drafts'),
 ('admission_promotion.manage','Manage admission promotion'),('inventory.manage','Manage inventory'),
 ('operations.manage','Manage optional operations modules'),('settings.manage','Manage institutional settings')
on conflict(permission_key) do update set description=excluded.description;

-- Keep the permission catalog readable only to authenticated users. Actual access to
-- operational records remains server-enforced through getSessionUser()/hasPermission().
alter table public.role_permission_catalog enable row level security;
drop policy if exists "authenticated can read permission catalog" on public.role_permission_catalog;
create policy "authenticated can read permission catalog" on public.role_permission_catalog
 for select to authenticated using (true);
revoke insert,update,delete on public.role_permission_catalog from anon,authenticated;
