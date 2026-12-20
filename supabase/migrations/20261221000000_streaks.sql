-- Milestone 5: daily streaks and Daily Practice.
-- Run once in Supabase: SQL Editor → New query → paste → Run (after the first migration).
--
-- Rules (DECISIONS.md D12, D26):
--   * Finishing any mission, new or replayed, counts as playing that day.
--   * The first replay finished each day is "Daily Practice": +5 XP, once a day.
--   * Days follow Adelaide time, decided by the database, never by the browser.
--   * One missed day per week (Monday to Sunday) is forgiven by a streak freeze.

create table public.daily_activity (
  user_id uuid not null references public.profiles (id) on delete cascade,
  activity_date date not null,
  primary key (user_id, activity_date)
);
alter table public.daily_activity enable row level security;
create policy "read own activity" on public.daily_activity
  for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.daily_activity from anon, authenticated;
grant select on public.daily_activity to authenticated;

-- Today's date in Adelaide.
create function public.game_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Australia/Adelaide')::date
$$;

-- complete_play now also records the day and pays Daily Practice.
-- The return type changes, so the old version is dropped first.
drop function public.complete_play(uuid, integer, text[]);
create function public.complete_play(p_play_id uuid, p_mission_xp integer, p_question_ids text[])
returns table (xp_gained integer, xp_earned integer, is_replay boolean, practice_xp integer)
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
  v_today date := public.game_today();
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

  -- Playing today keeps the streak going.
  insert into public.daily_activity (user_id, activity_date) values (v_play.user_id, v_today)
    on conflict do nothing;

  -- Daily Practice: the first replay finished today earns 5 XP. The unique
  -- (user_id, source_key) stops a second payout the same day.
  practice_xp := 0;
  if is_replay then
    insert into public.reward_transactions (user_id, amount, source_key)
      values (v_play.user_id, 5, 'practice:' || v_today)
      on conflict (user_id, source_key) do nothing;
    if found then practice_xp := 5; end if;
  end if;

  update public.mission_plays set completed_at = now() where id = p_play_id;
  return next;
end;
$$;
revoke all on function public.complete_play(uuid, integer, text[]) from public, anon, authenticated;
grant execute on function public.complete_play(uuid, integer, text[]) to service_role;

-- Streak numbers for one player. Runs with the caller's rights, so Row Level
-- Security means a player only ever sees their own.
--   current_streak: days in a row up to today (or yesterday, if today isn't
--     played yet), with at most one missed day forgiven per week.
--   longest_streak: the longest run of back-to-back days, found with the
--     "gaps and islands" method: date minus row number is constant within a run.
--   freeze_used_this_week: whether this week's forgiven day is used up.
create function public.streak_stats(p_user_id uuid)
returns table (current_streak integer, longest_streak integer, played_today boolean, freeze_used_this_week boolean)
language plpgsql stable
set search_path = ''
as $$
declare
  v_today date := public.game_today();
  v_day date;
  v_frozen_weeks date[] := '{}';
  v_week date;
begin
  played_today := exists (select 1 from public.daily_activity where user_id = p_user_id and activity_date = v_today);
  v_day := case when played_today then v_today else v_today - 1 end;
  current_streak := 0;
  loop
    if exists (select 1 from public.daily_activity where user_id = p_user_id and activity_date = v_day) then
      current_streak := current_streak + 1;
    else
      v_week := date_trunc('week', v_day)::date;
      -- A single missed day, with play the day before, can use that week's freeze.
      if not (v_week = any (v_frozen_weeks))
         and exists (select 1 from public.daily_activity where user_id = p_user_id and activity_date = v_day - 1) then
        v_frozen_weeks := v_frozen_weeks || v_week;
      else
        exit;
      end if;
    end if;
    v_day := v_day - 1;
  end loop;
  freeze_used_this_week := date_trunc('week', v_today)::date = any (v_frozen_weeks);

  select coalesce(max(days), 0) into longest_streak from (
    select count(*) as days
    from (
      select activity_date, activity_date - (row_number() over (order by activity_date))::integer as island
      from public.daily_activity where user_id = p_user_id
    ) d
    group by island
  ) islands;
  return next;
end;
$$;
revoke all on function public.streak_stats(uuid) from public, anon;
grant execute on function public.streak_stats(uuid) to authenticated, service_role;
