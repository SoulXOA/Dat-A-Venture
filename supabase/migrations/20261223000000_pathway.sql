-- 3D intro: the player chooses a start-up or a big corporation (DECISIONS.md D29).
-- The choice is cosmetic: the missions are the same on both pathways.
alter table public.profiles
  add column if not exists pathway text check (pathway in ('startup', 'corporate'));

-- Players may change it themselves, like their character and goal.
grant update (pathway) on public.profiles to authenticated;
