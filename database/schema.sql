-- Legacy Supabase schema retained for migration reference only.
-- Do not run for the current application. Use postgres-schema.sql instead.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'NCPL member',
  role text not null default 'student' check (role in ('student', 'mentor', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.ncpl_create_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'NCPL member'), 'student')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists ncpl_auth_user_created on auth.users;
create trigger ncpl_auth_user_created
  after insert on auth.users
  for each row execute procedure public.ncpl_create_profile();

create or replace function public.ncpl_is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create table if not exists public.programmes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 4 and 140),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null,
  domain text not null default '',
  summary text not null,
  duration text not null,
  fee numeric(10,2) not null default 0 check (fee >= 0),
  topics text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'registration_closed', 'in_progress', 'completed', 'archived')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid not null references public.programmes(id) on delete restrict,
  institution text not null,
  degree text not null,
  semester text not null,
  academic_session text not null,
  selected_topics text[] not null check (cardinality(selected_topics) > 0),
  status text not null default 'submitted' check (status in ('submitted', 'under_review', 'approved', 'rejected', 'withdrawn')),
  payment_status text not null default 'not_required' check (payment_status in ('not_required', 'pending', 'successful', 'failed', 'refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, programme_id)
);

create table if not exists public.mentor_assignments (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid not null references public.programmes(id) on delete cascade,
  batch_label text not null default '',
  created_at timestamptz not null default now(),
  unique (mentor_id, programme_id, batch_label)
);

create table if not exists public.daily_activities (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid not null references public.programmes(id) on delete restrict,
  activity_date date not null,
  topic text not null,
  title text not null,
  work_performed text not null,
  learning_outcomes text not null,
  hours numeric(4,1) not null check (hours > 0 and hours <= 16),
  status text not null default 'submitted' check (status in ('submitted', 'under_review', 'approved', 'revision_required', 'evaluated')),
  mentor_feedback text,
  marks numeric(5,2) check (marks >= 0 and marks <= 50),
  evaluated_by uuid references public.profiles(id) on delete set null,
  evaluated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.ncpl_validate_application_topics()
returns trigger language plpgsql security definer set search_path = public as $$
declare allowed_topics text[]; programme_fee numeric(10,2); programme_status text;
begin
  select topics, fee, status into allowed_topics, programme_fee, programme_status from public.programmes where id = new.programme_id;
  if allowed_topics is null then raise exception 'Programme is not open for applications'; end if;
  if tg_op = 'INSERT' and programme_status <> 'published' then raise exception 'Programme is not open for applications'; end if;
  if tg_op = 'UPDATE' and new.programme_id is distinct from old.programme_id and programme_status <> 'published' then raise exception 'Programme is not open for applications'; end if;
  if not (new.selected_topics <@ allowed_topics) then raise exception 'Selected topics must belong to this programme'; end if;
  if programme_fee > 0 and new.status = 'approved' and new.payment_status <> 'successful' then raise exception 'Payment must be verified before approving this programme application'; end if;
  return new;
end;
$$;

drop trigger if exists ncpl_application_topics on public.applications;
create trigger ncpl_application_topics before insert or update of programme_id, selected_topics, status, payment_status on public.applications
  for each row execute procedure public.ncpl_validate_application_topics();

create or replace function public.ncpl_validate_activity_programme()
returns trigger language plpgsql security definer set search_path = public as $$
declare allowed_topics text[];
begin
  select topics into allowed_topics from public.programmes where id = new.programme_id;
  if allowed_topics is null or not (new.topic = any(allowed_topics)) then raise exception 'Topic does not belong to this programme'; end if;
  return new;
end;
$$;

drop trigger if exists ncpl_activity_topic on public.daily_activities;
create trigger ncpl_activity_topic before insert or update of programme_id, topic on public.daily_activities
  for each row execute procedure public.ncpl_validate_activity_programme();

create index if not exists applications_student_idx on public.applications(student_id, created_at desc);
create index if not exists applications_programme_status_idx on public.applications(programme_id, status);
create index if not exists activities_student_date_idx on public.daily_activities(student_id, activity_date desc);
create index if not exists activities_programme_status_idx on public.daily_activities(programme_id, status, activity_date desc);
create index if not exists mentor_assignments_mentor_idx on public.mentor_assignments(mentor_id, programme_id);

create or replace function public.ncpl_can_view_student(target_student uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.applications a
    join public.mentor_assignments ma on ma.programme_id = a.programme_id
    where a.student_id = target_student and ma.mentor_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.programmes enable row level security;
alter table public.applications enable row level security;
alter table public.mentor_assignments enable row level security;
alter table public.daily_activities enable row level security;

drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles for select to authenticated
  using (id = auth.uid() or public.ncpl_is_admin() or public.ncpl_can_view_student(id));

drop policy if exists programmes_read_published_or_admin on public.programmes;
create policy programmes_read_published_or_admin on public.programmes for select to anon, authenticated
  using (status = 'published' or public.ncpl_is_admin());
drop policy if exists programmes_admin_insert on public.programmes;
create policy programmes_admin_insert on public.programmes for insert to authenticated
  with check (public.ncpl_is_admin());
drop policy if exists programmes_admin_update on public.programmes;
create policy programmes_admin_update on public.programmes for update to authenticated
  using (public.ncpl_is_admin()) with check (public.ncpl_is_admin());

drop policy if exists applications_read_owner_or_admin on public.applications;
create policy applications_read_owner_or_admin on public.applications for select to authenticated
  using (student_id = auth.uid() or public.ncpl_is_admin());
drop policy if exists applications_student_create on public.applications;
create policy applications_student_create on public.applications for insert to authenticated
  with check (student_id = auth.uid() and status = 'submitted' and payment_status = 'not_required' and exists (select 1 from public.programmes p where p.id = programme_id and p.status = 'published' and p.fee = 0));
drop policy if exists applications_admin_update on public.applications;
create policy applications_admin_update on public.applications for update to authenticated
  using (public.ncpl_is_admin()) with check (public.ncpl_is_admin());

drop policy if exists mentor_assignments_read_assigned_or_admin on public.mentor_assignments;
create policy mentor_assignments_read_assigned_or_admin on public.mentor_assignments for select to authenticated
  using (mentor_id = auth.uid() or public.ncpl_is_admin());
drop policy if exists mentor_assignments_admin_manage on public.mentor_assignments;
create policy mentor_assignments_admin_manage on public.mentor_assignments for all to authenticated
  using (public.ncpl_is_admin()) with check (public.ncpl_is_admin());

drop policy if exists activities_read_owner_assigned_or_admin on public.daily_activities;
create policy activities_read_owner_assigned_or_admin on public.daily_activities for select to authenticated
  using (
    student_id = auth.uid()
    or public.ncpl_is_admin()
    or exists (select 1 from public.mentor_assignments ma where ma.mentor_id = auth.uid() and ma.programme_id = daily_activities.programme_id)
  );
drop policy if exists activities_student_create on public.daily_activities;
create policy activities_student_create on public.daily_activities for insert to authenticated
  with check (
    student_id = auth.uid()
    and status = 'submitted'
    and exists (select 1 from public.applications a where a.student_id = auth.uid() and a.programme_id = daily_activities.programme_id and a.status = 'approved')
  );
drop policy if exists activities_student_revision on public.daily_activities;
drop policy if exists activities_mentor_or_admin_review on public.daily_activities;
create policy activities_mentor_or_admin_review on public.daily_activities for update to authenticated
  using (
    public.ncpl_is_admin()
    or exists (select 1 from public.mentor_assignments ma where ma.mentor_id = auth.uid() and ma.programme_id = daily_activities.programme_id)
  )
  with check (
    public.ncpl_is_admin()
    or exists (select 1 from public.mentor_assignments ma where ma.mentor_id = auth.uid() and ma.programme_id = daily_activities.programme_id)
  );

comment on table public.profiles is 'NCPL user profile and role. Assign admin/mentor roles only from a trusted administrator account.';
comment on table public.daily_activities is 'Student daily work journal with mentor evaluation and revision workflow.';

-- Keep the API surface explicit. RLS policies above still apply to all granted rows.
grant usage on schema public to anon, authenticated;
revoke all on public.profiles, public.programmes, public.applications, public.mentor_assignments, public.daily_activities from anon, authenticated;
grant select on public.profiles to authenticated;
grant select on public.programmes to anon, authenticated;
grant insert, update on public.programmes to authenticated;
grant select, insert, update on public.applications to authenticated;
grant select, insert, update on public.mentor_assignments to authenticated;
grant select, insert on public.daily_activities to authenticated;
grant update (status, mentor_feedback, marks, evaluated_by, evaluated_at) on public.daily_activities to authenticated;
