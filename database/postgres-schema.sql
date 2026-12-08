-- NCPL PostgreSQL schema. Run once against the configured PostgreSQL database.
create extension if not exists pgcrypto;

create table if not exists auth_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists profiles (
  id uuid primary key references auth_users(id) on delete cascade,
  full_name text not null default 'NCPL member',
  role text not null default 'student' check (role in ('student','mentor','admin')),
  created_at timestamptz not null default now()
);

create table if not exists programmes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 4 and 140),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null, domain text not null default '', summary text not null,
  duration text not null, fee numeric(10,2) not null default 0 check (fee >= 0),
  topics text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','published','registration_closed','in_progress','completed','archived')),
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  programme_id uuid not null references programmes(id) on delete restrict,
  institution text not null, degree text not null, semester text not null, academic_session text not null,
  selected_topics text[] not null check (cardinality(selected_topics) > 0),
  status text not null default 'submitted' check (status in ('submitted','under_review','approved','rejected','withdrawn')),
  payment_status text not null default 'not_required' check (payment_status in ('not_required','pending','successful','failed','refunded')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (student_id, programme_id)
);

create table if not exists mentor_assignments (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references profiles(id) on delete cascade,
  programme_id uuid not null references programmes(id) on delete cascade,
  batch_label text not null default '', created_at timestamptz not null default now(),
  unique (mentor_id, programme_id, batch_label)
);

create table if not exists daily_activities (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  programme_id uuid not null references programmes(id) on delete restrict,
  activity_date date not null, topic text not null, title text not null, work_performed text not null,
  learning_outcomes text not null, hours numeric(4,1) not null check (hours > 0 and hours <= 16),
  status text not null default 'submitted' check (status in ('submitted','under_review','approved','revision_required','evaluated')),
  mentor_feedback text, marks numeric(5,2) check (marks >= 0 and marks <= 50),
  evaluated_by uuid references profiles(id) on delete set null, evaluated_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- Learning workspace data. `content_base64` keeps small PDF/document uploads
-- portable on the current serverless Postgres setup. The API enforces size caps.
alter table programmes add column if not exists duration_days integer not null default 1 check (duration_days > 0 and duration_days <= 365);
alter table applications add column if not exists course_completed boolean not null default false;

create table if not exists course_resources (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references programmes(id) on delete cascade,
  title text not null, description text not null default '',
  resource_url text not null default '', file_name text, mime_type text,
  content_base64 text, created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (resource_url <> '' or content_base64 is not null)
);

create table if not exists course_schedules (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references programmes(id) on delete cascade,
  instructor_id uuid references profiles(id) on delete set null,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  starts_at time not null, duration_minutes integer not null default 60 check (duration_minutes between 15 and 480),
  teams_join_url text not null default '', teams_meeting_id text,
  teams_sync_status text not null default 'manual' check (teams_sync_status in ('manual','pending','connected','error')),
  created_at timestamptz not null default now(),
  unique (programme_id, day_of_week, starts_at)
);
alter table course_schedules add column if not exists teams_last_synced_at timestamptz;

create table if not exists homework_submissions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  programme_id uuid not null references programmes(id) on delete restrict,
  title text not null, file_name text not null, mime_type text not null,
  content_base64 text not null, status text not null default 'submitted' check (status in ('submitted','reviewed','revision_required')),
  feedback text not null default '', uploaded_at timestamptz not null default now(),
  reviewed_by uuid references profiles(id) on delete set null
);

create table if not exists teams_attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  schedule_id uuid references course_schedules(id) on delete cascade,
  session_date date not null, minutes_attended integer not null default 0 check (minutes_attended >= 0),
  attendance_status text not null check (attendance_status in ('present','late','absent','excused')),
  graph_meeting_id text, graph_record_id text, synced_at timestamptz,
  unique (student_id, schedule_id, session_date)
);

create table if not exists pdf_templates (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid references programmes(id) on delete cascade,
  document_type text not null check (document_type in ('acceptance','certificate')),
  file_name text not null, content_base64 text not null,
  placements jsonb not null default '[]'::jsonb,
  updated_by uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists payment_transactions (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references applications(id) on delete set null,
  student_id uuid references profiles(id) on delete set null,
  programme_id uuid references programmes(id) on delete set null,
  amount_paise bigint not null check (amount_paise >= 0), currency text not null default 'INR',
  mode text not null check (mode in ('demo','test','live')),
  status text not null check (status in ('created','authorized','captured','failed','refunded')),
  razorpay_order_id text, razorpay_payment_id text, receipt text,
  created_at timestamptz not null default now(), captured_at timestamptz
);

create table if not exists integration_credentials (
  provider text not null check (provider in ('microsoft','razorpay')),
  environment text not null check (environment in ('demo','test','live','production')),
  encrypted_payload text not null,
  is_active boolean not null default false,
  configured_by uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (provider, environment)
);
alter table payment_transactions add column if not exists application_id uuid references applications(id) on delete set null;
alter table integration_credentials add column if not exists is_active boolean not null default false;

create index if not exists course_resources_programme_idx on course_resources(programme_id, created_at desc);
create index if not exists course_schedules_programme_day_idx on course_schedules(programme_id, day_of_week, starts_at);
create index if not exists homework_student_idx on homework_submissions(student_id, uploaded_at desc);
create index if not exists homework_programme_idx on homework_submissions(programme_id, status, uploaded_at desc);
create index if not exists teams_attendance_student_idx on teams_attendance(student_id, session_date desc);
create index if not exists payments_mode_status_idx on payment_transactions(mode, status, created_at desc);
create unique index if not exists integration_single_active_provider_idx on integration_credentials(provider) where is_active;

create index if not exists applications_student_idx on applications(student_id, created_at desc);
create index if not exists applications_programme_status_idx on applications(programme_id, status);
create index if not exists activities_student_date_idx on daily_activities(student_id, activity_date desc);
create index if not exists activities_programme_status_idx on daily_activities(programme_id, status, activity_date desc);
create index if not exists mentor_assignments_mentor_idx on mentor_assignments(mentor_id, programme_id);

-- Promote a trusted account explicitly after signup, for example:
-- update profiles set role = 'admin' where id = (select id from auth_users where email = 'admin@example.com');
