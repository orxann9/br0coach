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

-- push notifications + automatic messages (added 2026-12-17), used by backend/functions/push
create extension if not exists pg_net;
create extension if not exists pg_cron;
-- server-only secrets (VAPID key pair made by the function, cron key): RLS on, no policies, no grants
create table if not exists public.app_private (key text primary key, value text not null);
alter table public.app_private enable row level security;
revoke all on public.app_private from anon, authenticated;
insert into public.app_private (key, value) values ('cron', encode(extensions.gen_random_bytes(32), 'hex')) on conflict (key) do nothing;
-- one row per device, written and read only by the function
create table if not exists public.push_subs (
  endpoint text primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  p256dh text not null, auth text not null,
  lang text not null default 'az' check (lang in ('az', 'ru', 'en')),
  is_admin boolean not null default false,
  created_at timestamptz not null default now(), seen_at timestamptz not null default now()
);
create index if not exists push_subs_uid on public.push_subs (uid);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon, authenticated;
-- reminders and automatic messages that were sent; the person sees their own in the bell
create table if not exists public.inbox (
  id uuid primary key default gen_random_uuid(),
  uid uuid not null references auth.users(id) on delete cascade,
  rule text not null, day date not null, text text not null, route text not null default '#/bell',
  created_at timestamptz not null default now(), unique (uid, rule, day)
);
alter table public.inbox enable row level security;
revoke insert, update, delete on public.inbox from anon, authenticated;
create policy "inbox read own or admin" on public.inbox for select to authenticated using (uid = (select auth.uid()) or public.is_admin());
-- student → coach pushes, for the hourly limit (function only)
create table if not exists public.push_log (id bigint generated always as identity primary key, uid uuid not null, at timestamptz not null default now());
create index if not exists push_log_uid_at on public.push_log (uid, at);
alter table public.push_log enable row level security;
revoke all on public.push_log from anon, authenticated;
-- coach settings (automatic message texts and switches)
create table if not exists public.app_settings (key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
alter table public.app_settings enable row level security;
create policy "app_settings admin all" on public.app_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- every hour at :05 (the function itself decides by Baku time who gets what). Replace <project> with the project ref:
-- select cron.schedule('push-hourly', '5 * * * *', $$ select net.http_post(
--   url := 'https://<project>.supabase.co/functions/v1/push', body := '{"action":"cron"}'::jsonb,
--   headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-key', (select value from public.app_private where key = 'cron'))) $$);

/* ---------- challenges (2026-12-17) ---------- */
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 80),
  note text not null default '' check (char_length(note) <= 400),
  start_day date not null, days int not null default 30 check (days between 3 and 90),
  created_at timestamptz not null default now()
);
alter table public.challenges enable row level security;
create policy "challenges read" on public.challenges for select to authenticated using (true);
create policy "challenges admin insert" on public.challenges for insert to authenticated with check (public.is_admin());
create policy "challenges admin update" on public.challenges for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "challenges admin delete" on public.challenges for delete to authenticated using (public.is_admin());
-- people join with a nickname; members of the same challenge see each other's nickname and points
create table if not exists public.challenge_members (
  challenge uuid not null references public.challenges(id) on delete cascade,
  uid uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick text not null check (char_length(nick) between 2 and 20),
  points int not null default 0 check (points >= 0), full_days int not null default 0 check (full_days >= 0),
  updated_at timestamptz not null default now(), primary key (challenge, uid)
);
create index if not exists challenge_members_uid on public.challenge_members (uid);
create unique index if not exists challenge_members_nick on public.challenge_members (challenge, lower(nick));
alter table public.challenge_members enable row level security;
create or replace function public.in_challenge(c uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.challenge_members m where m.challenge = c and m.uid = (select auth.uid())) $$;
revoke all on function public.in_challenge(uuid) from public, anon;
grant execute on function public.in_challenge(uuid) to authenticated;
create policy "members read same challenge" on public.challenge_members for select to authenticated using (uid = (select auth.uid()) or public.is_admin() or public.in_challenge(challenge));
create policy "members join self" on public.challenge_members for insert to authenticated with check (uid = (select auth.uid()));
create policy "members update self" on public.challenge_members for update to authenticated using (uid = (select auth.uid())) with check (uid = (select auth.uid()));
create policy "members leave or admin" on public.challenge_members for delete to authenticated using (uid = (select auth.uid()) or public.is_admin());
-- points are counted on the phone; the database caps them at 10 × days passed and closes the table a day after the end
create or replace function public.challenge_guard() returns trigger language plpgsql set search_path = '' as $$
declare c public.challenges; d int; td date := (now() at time zone 'Asia/Baku')::date;
begin
  select * into c from public.challenges where id = new.challenge;
  if not found then raise exception 'no challenge'; end if;
  if td > c.start_day + c.days then raise exception 'challenge over'; end if;
  if tg_op = 'UPDATE' and (new.challenge <> old.challenge or new.uid <> old.uid) then raise exception 'fixed'; end if;
  d := greatest(0, least(c.days, td - c.start_day + 1));
  new.points := least(new.points, d * 10); new.full_days := least(new.full_days, d); new.updated_at := now();
  return new;
end $$;
revoke all on function public.challenge_guard() from public, anon, authenticated;
create trigger challenge_guard before insert or update on public.challenge_members for each row execute function public.challenge_guard();

/* ---------- products read from barcodes and labels (2026-12-17) ---------- */
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  code text not null check (code ~ '^[0-9]{8,14}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 4000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index if not exists products_one_approved on public.products (code) where status <> 'pending';
create unique index if not exists products_one_pending on public.products (code, created_by) where status = 'pending';
create index if not exists products_created_by on public.products (created_by);
alter table public.products enable row level security;
create policy "products read" on public.products for select to authenticated using (status <> 'pending' or created_by = (select auth.uid()) or public.is_admin());
create policy "products insert" on public.products for insert to authenticated with check (public.is_admin() or (created_by = (select auth.uid()) and status = 'pending'));
create policy "products update" on public.products for update to authenticated using (public.is_admin() or (created_by = (select auth.uid()) and status = 'pending')) with check (public.is_admin() or (created_by = (select auth.uid()) and status = 'pending'));
create policy "products delete admin" on public.products for delete to authenticated using (public.is_admin());
-- label photos read by AI, for the daily limit (label function only)
create table if not exists public.label_log (id bigint generated always as identity primary key, uid uuid not null, at timestamptz not null default now());
create index if not exists label_log_uid_at on public.label_log (uid, at);
alter table public.label_log enable row level security;
revoke all on public.label_log from anon, authenticated;
