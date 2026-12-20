-- Milestone 4: accounts and saved progress.
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
--
-- Security model (DECISIONS.md D24):
--   * Players can READ only their own rows (Row Level Security).
--   * Players can UPDATE only the cosmetic parts of their own profile.
--   * Nothing that affects XP can be written from the browser. The app's
--     server grades answers and writes attempts, plays, completions and XP
--     with the secret key, through the functions at the bottom of this file.

-- ── Profiles ────────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  career_id text not null default 'data-analyst',
  avatar text check (avatar in ('man', 'woman')),
  goal text check (char_length(goal) <= 60),
  contract_id text check (contract_id in ('guided', 'standard', 'stretch')),
  contract_rank text check (char_length(contract_rank) <= 60),
  created_at timestamptz not null default now()
);

-- ── Plays: one run through a mission, so "Show answer" is counted per play ──
create table public.mission_plays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  mission_id text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);
create index mission_plays_user_idx on public.mission_plays (user_id, mission_id);

-- ── Attempts: every answer the server graded, and every "Show answer" ───────
create table public.mission_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  play_id uuid not null references public.mission_plays (id) on delete cascade,
  mission_id text not null,
  question_id text not null,
  answer jsonb,
  is_correct boolean not null,
  revealed boolean not null default false,
  created_at timestamptz not null default now()
);
create index mission_attempts_play_idx on public.mission_attempts (play_id, question_id);

-- ── Completions: one row per mission per player (no duplicates possible) ────
create table public.mission_completions (
  user_id uuid not null references public.profiles (id) on delete cascade,
  mission_id text not null,
  completed_at timestamptz not null default now(),
  xp_awarded integer not null default 0 check (xp_awarded >= 0),
  primary key (user_id, mission_id)
);

-- ── XP ledger: total XP is the sum; each play can pay out once ──────────────
create table public.reward_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount integer not null check (amount > 0),
  source_key text not null,
  created_at timestamptz not null default now(),
  unique (user_id, source_key)
);

-- Total XP per player. security_invoker makes it obey the RLS rules below.
create view public.player_xp with (security_invoker = on) as
  select user_id, coalesce(sum(amount), 0)::integer as xp
  from public.reward_transactions
  group by user_id;

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.mission_plays enable row level security;
alter table public.mission_attempts enable row level security;
alter table public.mission_completions enable row level security;
alter table public.reward_transactions enable row level security;

create policy "read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "update own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "read own plays" on public.mission_plays
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "read own attempts" on public.mission_attempts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "read own completions" on public.mission_completions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "read own rewards" on public.reward_transactions
  for select to authenticated using ((select auth.uid()) = user_id);

-- Column-level limits: players may only change the cosmetic profile fields.
revoke all on public.profiles, public.mission_plays, public.mission_attempts,
  public.mission_completions, public.reward_transactions, public.player_xp from anon, authenticated;
grant select on public.profiles, public.mission_plays, public.mission_attempts,
  public.mission_completions, public.reward_transactions, public.player_xp to authenticated;
grant update (display_name, avatar, goal, contract_id, contract_rank) on public.profiles to authenticated;

-- ── Award XP for a finished play (called only by the app's server) ─────────
-- The server passes the mission's XP and question ids from the content files.
-- Every question must be answered correctly or revealed in this play.
-- XP = mission XP × (questions solved without "Show answer" ÷ questions),
-- and a mission never pays more than its full XP in total (D21).
create function public.complete_play(p_play_id uuid, p_mission_xp integer, p_question_ids text[])
returns table (xp_gained integer, xp_earned integer, is_replay boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_play public.mission_plays%rowtype;
  v_total integer := cardinality(p_question_ids);
  v_done integer;
  v_clean integer;
  v_already integer;
begin
  select * into v_play from public.mission_plays where id = p_play_id for update;
  if not found then raise exception 'play not found'; end if;
  if v_play.completed_at is not null then raise exception 'play already completed'; end if;
  if v_total = 0 then raise exception 'mission has no questions'; end if;

  select
    count(*) filter (where q.correct or q.revealed),
    count(*) filter (where q.correct and not q.revealed)
  into v_done, v_clean
  from (
    select qid,
      exists (select 1 from public.mission_attempts a where a.play_id = p_play_id and a.question_id = qid and a.is_correct) as correct,
      exists (select 1 from public.mission_attempts a where a.play_id = p_play_id and a.question_id = qid and a.revealed) as revealed
    from unnest(p_question_ids) as qid
  ) q;
  if v_done < v_total then raise exception 'not every question is finished'; end if;

  xp_earned := floor(p_mission_xp * v_clean / v_total::numeric);

  insert into public.mission_completions (user_id, mission_id)
    values (v_play.user_id, v_play.mission_id)
    on conflict (user_id, mission_id) do nothing;
  -- FOUND is true when the insert added a row, i.e. this is the first completion.
  is_replay := not found;
  select c.xp_awarded into v_already from public.mission_completions c
    where c.user_id = v_play.user_id and c.mission_id = v_play.mission_id for update;

  xp_gained := greatest(0, xp_earned - v_already);
  if xp_gained > 0 then
    update public.mission_completions set xp_awarded = xp_awarded + xp_gained
      where user_id = v_play.user_id and mission_id = v_play.mission_id;
    insert into public.reward_transactions (user_id, amount, source_key)
      values (v_play.user_id, xp_gained, 'mission:' || v_play.mission_id || ':play:' || p_play_id);
  end if;

  update public.mission_plays set completed_at = now() where id = p_play_id;
  return next;
end;
$$;

revoke all on function public.complete_play(uuid, integer, text[]) from public, anon, authenticated;
grant execute on function public.complete_play(uuid, integer, text[]) to service_role;
