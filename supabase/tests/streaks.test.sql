-- Streak and Daily Practice checks. Run after local-stub.sql and both
-- migrations (see supabase/README.md). Each \echo says what should happen.
\set ON_ERROR_STOP 0
insert into auth.users (id, email) values ('33333333-3333-3333-3333-333333333333','s@x');
set role service_role;
insert into public.profiles (id, display_name) values ('33333333-3333-3333-3333-333333333333','Streaky');
\echo '-- S1 no activity: streak 0'
select * from public.streak_stats('33333333-3333-3333-3333-333333333333');
\echo '-- S2 played today, yesterday and the day before: 3 days, longest 3'
insert into public.daily_activity select '33333333-3333-3333-3333-333333333333', public.game_today() - d from generate_series(0, 2) d;
select current_streak, longest_streak, played_today from public.streak_stats('33333333-3333-3333-3333-333333333333');
\echo '-- S3 a 5-day run ending 10 days ago: longest becomes 5, current stays 3'
insert into public.daily_activity select '33333333-3333-3333-3333-333333333333', public.game_today() - d from generate_series(10, 14) d;
select current_streak, longest_streak from public.streak_stats('33333333-3333-3333-3333-333333333333');
\echo '-- S4 not played today yet: streak still shows yesterday''s run'
delete from public.daily_activity where activity_date = public.game_today();
select current_streak, played_today from public.streak_stats('33333333-3333-3333-3333-333333333333');
\echo '-- S5 one missed day is forgiven by the freeze (days -1, -2, gap -3, -4, -5): 4'
delete from public.daily_activity where user_id = '33333333-3333-3333-3333-333333333333';
insert into public.daily_activity select '33333333-3333-3333-3333-333333333333', public.game_today() - d from unnest(array[1, 2, 4, 5]) d;
select current_streak from public.streak_stats('33333333-3333-3333-3333-333333333333');
\echo '-- S6 two missed days in a row end the streak (days -1, gap -2 -3, -4): 1'
delete from public.daily_activity where user_id = '33333333-3333-3333-3333-333333333333';
insert into public.daily_activity select '33333333-3333-3333-3333-333333333333', public.game_today() - d from unnest(array[1, 4]) d;
select current_streak from public.streak_stats('33333333-3333-3333-3333-333333333333');
\echo '-- S7 Daily Practice: first replay pays 5 XP once a day'
delete from public.daily_activity where user_id = '33333333-3333-3333-3333-333333333333';
insert into public.mission_plays (id, user_id, mission_id) values
  ('bbbbbbbb-0000-0000-0000-000000000001','33333333-3333-3333-3333-333333333333','m01'),
  ('bbbbbbbb-0000-0000-0000-000000000002','33333333-3333-3333-3333-333333333333','m01'),
  ('bbbbbbbb-0000-0000-0000-000000000003','33333333-3333-3333-3333-333333333333','m01');
insert into public.mission_attempts (user_id, play_id, mission_id, question_id, is_correct)
  select '33333333-3333-3333-3333-333333333333', p, 'm01', 'q1', true
  from unnest(array['bbbbbbbb-0000-0000-0000-000000000001','bbbbbbbb-0000-0000-0000-000000000002','bbbbbbbb-0000-0000-0000-000000000003']::uuid[]) p;
\echo '   first play: 10 XP, no practice'
select * from public.complete_play('bbbbbbbb-0000-0000-0000-000000000001', 10, array['q1']);
\echo '   first replay today: 0 mission XP, practice 5'
select * from public.complete_play('bbbbbbbb-0000-0000-0000-000000000002', 10, array['q1']);
\echo '   second replay today: practice 0'
select * from public.complete_play('bbbbbbbb-0000-0000-0000-000000000003', 10, array['q1']);
\echo '   total XP 15, played today, streak 1'
select xp from public.player_xp where user_id = '33333333-3333-3333-3333-333333333333';
select current_streak, played_today from public.streak_stats('33333333-3333-3333-3333-333333333333');
reset role;
\echo '-- S8 a player sees only their own streak; others see 0; cannot insert activity'
set role authenticated; select set_config('request.jwt.claims','{"sub":"11111111-1111-1111-1111-111111111111"}',false);
select current_streak, longest_streak from public.streak_stats('33333333-3333-3333-3333-333333333333');
insert into public.daily_activity values ('11111111-1111-1111-1111-111111111111', public.game_today());
reset role;
