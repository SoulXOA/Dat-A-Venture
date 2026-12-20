# Analytics: is anyone learning, and do they come back?

The brief (§16) asks whether players **learn** and **return**. The app records six events in the `events` table ([migration](../supabase/migrations/20261222000000_events.sql), decision D28). The queries below answer the brief's questions. Paste any of them into Supabase's **SQL Editor** to run it.

A *player* is a signed-in account (`user_id`) or, for guests, a random id made in their browser (`anonymous_id`). When a guest creates an account, their earlier events stay under the guest id, so guest-to-account journeys are counted separately. That's a known limitation for v0.1.

| Event | When | Properties |
| --- | --- | --- |
| `account_created` | Sign-up | `from_guest` |
| `career_selected` | Joining SoulMart | `career`, `goal`, `avatar` |
| `mission_started` | "Start the challenge" | `mission` |
| `answer_submitted` | Each checked answer | `mission`, `question`, `correct`, `attempt` |
| `mission_completed` | Mission finished | `mission`, `xp`, `replay`, `revealed` |
| `level_increased` | Level up | `level` |

## 1. Activation rate: what share of new players finish their first mission?

```sql
with players as (
  select coalesce(user_id, anonymous_id) as player, min(created_at) as joined
  from events where name = 'career_selected' group by 1
)
select
  count(*) as players,
  count(*) filter (where exists (
    select 1 from events e
    where coalesce(e.user_id, e.anonymous_id) = p.player and e.name = 'mission_completed'
  )) as activated,
  round(100.0 * count(*) filter (where exists (
    select 1 from events e
    where coalesce(e.user_id, e.anonymous_id) = p.player and e.name = 'mission_completed'
  )) / nullif(count(*), 0), 1) as activation_pct
from players p;
```

## 2. Mission funnel: where do players give up?

```sql
select
  properties ->> 'mission' as mission,
  count(distinct coalesce(user_id, anonymous_id)) filter (where name = 'mission_started') as started,
  count(distinct coalesce(user_id, anonymous_id)) filter (where name = 'mission_completed') as completed,
  round(100.0 * count(distinct coalesce(user_id, anonymous_id)) filter (where name = 'mission_completed')
        / nullif(count(distinct coalesce(user_id, anonymous_id)) filter (where name = 'mission_started'), 0), 1) as completion_pct
from events
where name in ('mission_started', 'mission_completed')
group by 1
order by 1;
```

A low `completion_pct` marks a mission that's too hard or confusing (brief: *mission abandonment*).

## 3. Hardest questions: first-try accuracy

```sql
select
  properties ->> 'mission' as mission,
  properties ->> 'question' as question,
  count(*) as first_tries,
  round(100.0 * count(*) filter (where (properties ->> 'correct')::boolean) / count(*), 1) as first_try_correct_pct
from events
where name = 'answer_submitted' and (properties ->> 'attempt')::int = 1
group by 1, 2
having count(*) >= 5
order by first_try_correct_pct
limit 10;
```

## 4. D1 and D7 retention: do players come back?

A player is *retained on day N* if they have any event N days after their first day (Adelaide time).

```sql
with activity as (
  select distinct coalesce(user_id, anonymous_id) as player,
         (created_at at time zone 'Australia/Adelaide')::date as day
  from events
),
first_day as (
  select player, min(day) as day0 from activity group by player
)
select
  f.day0 as cohort_day,
  count(*) as new_players,
  round(100.0 * count(*) filter (where exists (select 1 from activity a where a.player = f.player and a.day = f.day0 + 1)) / count(*), 1) as d1_pct,
  round(100.0 * count(*) filter (where exists (select 1 from activity a where a.player = f.player and a.day = f.day0 + 7)) / count(*), 1) as d7_pct
from first_day f
group by f.day0
order by f.day0;
```

Recent cohorts show 0% until enough days have passed: read D7 only for cohorts at least 7 days old.

## 5. Which goals do players choose?

```sql
select properties ->> 'goal' as goal, count(*) as players
from events where name = 'career_selected'
group by 1 order by 2 desc;
```

## 6. Do players use "Show answer"?

```sql
select properties ->> 'mission' as mission,
       count(*) as completions,
       round(avg((properties ->> 'revealed')::int), 2) as avg_answers_revealed
from events
where name = 'mission_completed' and not (properties ->> 'replay')::boolean
group by 1 order by 1;
```
