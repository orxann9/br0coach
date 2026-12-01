-- br0coach — Supabase schema (prototype backend)
-- Two documents per person so coach and student never overwrite each other:
--   user_docs  : written by the person (profile, food, workouts, check-ins, own chat messages, read flags, subscription request)
--   coach_docs : written by the coach/admin (approval, payments, override, program, menu, check-in replies, notes, coach chat messages)
-- Admin = a Supabase auth user whose app_metadata.role = 'admin'.

create or replace function public.is_admin() returns boolean
language sql stable set search_path = '' as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

create table if not exists public.user_docs (
  id uuid primary key references auth.users(id) on delete cascade,
  short_id bigint generated always as identity (start with 10001) unique,
  login text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.coach_docs (
  id uuid primary key references auth.users(id) on delete cascade,
  coach_id text not null default 'coach_1',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.broadcasts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  audience text not null default 'all' check (audience in ('all', 'students', 'free', 'user')),
  target uuid references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb
);

alter table public.user_docs enable row level security;
alter table public.coach_docs enable row level security;
alter table public.broadcasts enable row level security;

-- user_docs: the person reads/writes their own row; admin reads all
create policy "user_docs select own or admin" on public.user_docs
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "user_docs insert own" on public.user_docs
  for insert to authenticated with check (id = auth.uid());
create policy "user_docs update own" on public.user_docs
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "user_docs delete own or admin" on public.user_docs
  for delete to authenticated using (id = auth.uid() or public.is_admin());

-- coach_docs: the person can only read their own; only admin writes
create policy "coach_docs select own or admin" on public.coach_docs
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "coach_docs admin insert" on public.coach_docs
  for insert to authenticated with check (public.is_admin());
create policy "coach_docs admin update" on public.coach_docs
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "coach_docs admin delete" on public.coach_docs
  for delete to authenticated using (public.is_admin());

-- broadcasts: everyone signed in reads (personal ones only by their target); only admin writes
create policy "broadcasts read" on public.broadcasts
  for select to authenticated using (audience <> 'user' or target = auth.uid() or public.is_admin());
create policy "broadcasts admin write" on public.broadcasts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- private bucket for check-in photos: path = <auth uid>/<file>
insert into storage.buckets (id, name, public)
values ('checkins', 'checkins', false)
on conflict (id) do nothing;

create policy "checkin photos read own or admin" on storage.objects
  for select to authenticated
  using (bucket_id = 'checkins' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy "checkin photos upload own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'checkins' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "checkin photos delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'checkins' and (storage.foldername(name))[1] = auth.uid()::text);

-- After the admin user (admin@br0coach.app) is created in the dashboard, run:
-- update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
--   where email = 'admin@br0coach.app';

-- coach-only workout templates (added 2026-11-30). Using a template copies its days into the student's program.
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.templates enable row level security;
create policy "templates admin all" on public.templates
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- "forgot password" requests (added 2026-11-30): created by the pw-help Edge Function, approved by the coach,
-- claimed once by the requesting device (token hash), which signs in and must set a new password.
create table if not exists public.pw_requests (
  id uuid primary key default gen_random_uuid(),
  uid uuid references auth.users(id) on delete cascade,
  login text not null,
  token_hash text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'used')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
alter table public.pw_requests enable row level security;
create policy "pw_requests admin read" on public.pw_requests for select to authenticated using (public.is_admin());
create policy "pw_requests admin decide" on public.pw_requests for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "pw_requests admin delete" on public.pw_requests for delete to authenticated using (public.is_admin());

-- password recovery answer (added 2026-12-01): salted PBKDF2 hash only, written/checked by the pw-help
-- Edge Function (service role). RLS on, no policies → unreadable for every client.
create table if not exists public.recovery (
  uid uuid primary key references auth.users(id) on delete cascade,
  salt text not null,
  hash text not null,
  attempts int not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.recovery enable row level security;

-- exercise form-check videos (added 2026-12-01): private bucket, path = <auth uid>/<file>, 50 MB, video only
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('formchecks', 'formchecks', false, 52428800, array['video/mp4', 'video/quicktime', 'video/webm', 'video/3gpp', 'video/x-m4v'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "formcheck videos read own or admin" on storage.objects for select to authenticated
  using (bucket_id = 'formchecks' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy "formcheck videos upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'formchecks' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "formcheck videos delete own or admin" on storage.objects for delete to authenticated
  using (bucket_id = 'formchecks' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
