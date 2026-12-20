-- Security and XP checks for the accounts migration. Run on a local Postgres
-- after local-stub.sql and the migration (see supabase/README.md). Each
-- \echo line says what should happen; ERROR lines are expected refusals.
\set ON_ERROR_STOP 0
insert into auth.users (id, email) values ('11111111-1111-1111-1111-111111111111','a@x'), ('22222222-2222-2222-2222-222222222222','b@x');
set role service_role;
insert into public.profiles (id, display_name) values ('11111111-1111-1111-1111-111111111111','Soul'), ('22222222-2222-2222-2222-222222222222','Other');
insert into public.mission_plays (id, user_id, mission_id) values ('aaaaaaaa-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','m02');
insert into public.mission_attempts (user_id, play_id, mission_id, question_id, is_correct, revealed) values
 ('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000001','m02','q1',true,false),
 ('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000001','m02','q2',false,false),
 ('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000001','m02','q2',true,false),
 ('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000001','m02','q3',false,true),
 ('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000001','m02','q4',true,false);
\echo '-- T1 incomplete play is refused (q5 missing)'
select * from public.complete_play('aaaaaaaa-0000-0000-0000-000000000001', 25, array['q1','q2','q3','q4','q5']);
\echo '-- T2 first completion with one reveal: 25*3/4 = 18'
select * from public.complete_play('aaaaaaaa-0000-0000-0000-000000000001', 25, array['q1','q2','q3','q4']);
\echo '-- T3 same play twice is refused'
select * from public.complete_play('aaaaaaaa-0000-0000-0000-000000000001', 25, array['q1','q2','q3','q4']);
insert into public.mission_plays (id, user_id, mission_id) values ('aaaaaaaa-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','m02');
insert into public.mission_attempts (user_id, play_id, mission_id, question_id, is_correct, revealed)
 select '11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000002','m02', q, true, false from unnest(array['q1','q2','q3','q4']) q;
\echo '-- T4 clean replay tops up +7, is_replay'
select * from public.complete_play('aaaaaaaa-0000-0000-0000-000000000002', 25, array['q1','q2','q3','q4']);
insert into public.mission_plays (id, user_id, mission_id) values ('aaaaaaaa-0000-0000-0000-000000000003','11111111-1111-1111-1111-111111111111','m02');
insert into public.mission_attempts (user_id, play_id, mission_id, question_id, is_correct, revealed)
 select '11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000003','m02', q, true, false from unnest(array['q1','q2','q3','q4']) q;
\echo '-- T5 another clean replay: 0'
select * from public.complete_play('aaaaaaaa-0000-0000-0000-000000000003', 25, array['q1','q2','q3','q4']);
\echo '-- T6 total XP 25'
select * from public.player_xp;
reset role;
\echo '-- As player 1 (authenticated)'
set role authenticated; select set_config('request.jwt.claims','{"sub":"11111111-1111-1111-1111-111111111111"}',false);
\echo '-- T7 sees own XP only'
select * from public.player_xp;
select count(*) as profiles_visible from public.profiles;
\echo '-- T8 cannot insert XP'
insert into public.reward_transactions (user_id, amount, source_key) values ('11111111-1111-1111-1111-111111111111', 9999, 'cheat');
\echo '-- T9 cannot update completions'
update public.mission_completions set xp_awarded = 999;
\echo '-- T10 cannot call complete_play'
select * from public.complete_play('aaaaaaaa-0000-0000-0000-000000000003', 25, array['q1']);
\echo '-- T11 can update own avatar, not career_id or created_at'
update public.profiles set avatar = 'man' where id = '11111111-1111-1111-1111-111111111111';
update public.profiles set career_id = 'x';
\echo '-- T12 cannot update other profile (0 rows)'
update public.profiles set avatar = 'man' where id = '22222222-2222-2222-2222-222222222222';
\echo '-- T13 cannot insert attempts or plays'
insert into public.mission_plays (user_id, mission_id) values ('11111111-1111-1111-1111-111111111111','m03');
insert into public.mission_attempts (user_id, play_id, mission_id, question_id, is_correct) values ('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000003','m02','q1',true);
reset role;
\echo '-- T14 anon sees nothing'
set role anon; select count(*) from public.profiles; reset role;
\echo '-- T15 deleting the auth user removes everything'
delete from auth.users where id = '11111111-1111-1111-1111-111111111111';
select (select count(*) from public.profiles) p, (select count(*) from public.reward_transactions) r, (select count(*) from public.mission_attempts) a;
