-- ============================================================
--  NR Jalis Study Tracker — Supabase database setup
--  Run this ONCE: Supabase dashboard → SQL Editor → New query
--  → paste everything → Run. (README.md, Step 2)
--  Safe to run again: it will not delete your data.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Tables ----------
-- Every row belongs to one user (user_id → auth.users).
-- Deleting a user deletes all of their data (on delete cascade).

create table if not exists public.settings (
  user_id        uuid primary key references auth.users (id) on delete cascade,
  bg_mode        text not null default 'auto'
                 check (bg_mode in ('auto', 'candle', 'green', 'rain')),
  city           text not null default 'Dhaka',
  lat            double precision not null default 23.8103,
  lon            double precision not null default 90.4125,
  daily_goal_min integer not null default 240
                 check (daily_goal_min between 10 and 1440),
  updated_at     timestamptz not null default now()
);

create table if not exists public.subjects (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users (id) on delete cascade,
  name             text not null check (char_length(name) between 1 and 120),
  color            text not null default '#f5b942',
  daily_target_min integer not null default 60
                   check (daily_target_min between 5 and 1440),
  created_at       timestamptz not null default now()
);

create table if not exists public.targets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  subject_id  uuid references public.subjects (id) on delete set null,
  title       text not null check (char_length(title) between 1 and 300),
  target_date date not null default current_date,
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.sessions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete set null,
  kind       text not null default 'focus'
             check (kind in ('focus', 'study', 'break')),
  minutes    integer not null check (minutes between 1 and 1440),
  started_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------- Indexes (fast lookups per user) ----------
create index if not exists subjects_user_idx  on public.subjects (user_id);
create index if not exists targets_user_date_idx on public.targets (user_id, target_date);
create index if not exists sessions_user_time_idx on public.sessions (user_id, started_at desc);

-- ---------- Row Level Security ----------
-- With RLS on, the public anon key can do NOTHING by itself.
-- Each logged-in user can only touch rows where user_id = their own id.

alter table public.settings enable row level security;
alter table public.subjects enable row level security;
alter table public.targets  enable row level security;
alter table public.sessions enable row level security;

-- settings: own row only
drop policy if exists "settings_select_own" on public.settings;
drop policy if exists "settings_insert_own" on public.settings;
drop policy if exists "settings_update_own" on public.settings;
drop policy if exists "settings_delete_own" on public.settings;
create policy "settings_select_own" on public.settings
  for select using (auth.uid() = user_id);
create policy "settings_insert_own" on public.settings
  for insert with check (auth.uid() = user_id);
create policy "settings_update_own" on public.settings
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "settings_delete_own" on public.settings
  for delete using (auth.uid() = user_id);

-- subjects: own rows only
drop policy if exists "subjects_select_own" on public.subjects;
drop policy if exists "subjects_insert_own" on public.subjects;
drop policy if exists "subjects_update_own" on public.subjects;
drop policy if exists "subjects_delete_own" on public.subjects;
create policy "subjects_select_own" on public.subjects
  for select using (auth.uid() = user_id);
create policy "subjects_insert_own" on public.subjects
  for insert with check (auth.uid() = user_id);
create policy "subjects_update_own" on public.subjects
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "subjects_delete_own" on public.subjects
  for delete using (auth.uid() = user_id);

-- targets: own rows only
drop policy if exists "targets_select_own" on public.targets;
drop policy if exists "targets_insert_own" on public.targets;
drop policy if exists "targets_update_own" on public.targets;
drop policy if exists "targets_delete_own" on public.targets;
create policy "targets_select_own" on public.targets
  for select using (auth.uid() = user_id);
create policy "targets_insert_own" on public.targets
  for insert with check (auth.uid() = user_id);
create policy "targets_update_own" on public.targets
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "targets_delete_own" on public.targets
  for delete using (auth.uid() = user_id);

-- sessions: own rows only
drop policy if exists "sessions_select_own" on public.sessions;
drop policy if exists "sessions_insert_own" on public.sessions;
drop policy if exists "sessions_update_own" on public.sessions;
drop policy if exists "sessions_delete_own" on public.sessions;
create policy "sessions_select_own" on public.sessions
  for select using (auth.uid() = user_id);
create policy "sessions_insert_own" on public.sessions
  for insert with check (auth.uid() = user_id);
create policy "sessions_update_own" on public.sessions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sessions_delete_own" on public.sessions
  for delete using (auth.uid() = user_id);

-- Done. You should see "Success. No rows returned" in the SQL Editor.
