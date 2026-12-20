-- Milestone 6: usage events, to measure whether players learn and come back.
-- Run once in Supabase: SQL Editor → New query → paste → Run.
--
-- Privacy (brief §15–16): no names, emails, IP addresses or device details.
-- Guests are counted with a random id made in their browser. Only the app's
-- server can write events; players can't read or write them (D28).

create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  anonymous_id uuid,
  name text not null check (name in (
    'account_created', 'career_selected', 'mission_started',
    'answer_submitted', 'mission_completed', 'level_increased'
  )),
  properties jsonb not null default '{}' check (pg_column_size(properties) < 2000),
  created_at timestamptz not null default now(),
  check (user_id is not null or anonymous_id is not null)
);
create index events_name_time_idx on public.events (name, created_at);
create index events_player_idx on public.events (coalesce(user_id, anonymous_id), created_at);

alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
-- No policies: only the server (service_role) reads and writes events.

-- Fix: the career id in the game's content is 'data_analyst' (underscore).
alter table public.profiles alter column career_id set default 'data_analyst';
update public.profiles set career_id = 'data_analyst' where career_id = 'data-analyst';
