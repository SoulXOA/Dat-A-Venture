-- Pathway checks (D29). Run after local-stub.sql and all migrations.
\set ON_ERROR_STOP 0
insert into auth.users (id, email) values ('33333333-3333-3333-3333-333333333333', 'p@x'), ('44444444-4444-4444-4444-444444444444', 'q@x');
insert into public.profiles (id, display_name) values ('33333333-3333-3333-3333-333333333333', 'P'), ('44444444-4444-4444-4444-444444444444', 'Q');
set role authenticated; select set_config('request.jwt.claims', '{"sub":"33333333-3333-3333-3333-333333333333"}', false);
\echo '-- P1 a player can set their own pathway (UPDATE 1)'
update public.profiles set pathway = 'startup' where id = '33333333-3333-3333-3333-333333333333';
\echo '-- P2 only start-up or corporate are allowed (ERROR expected)'
update public.profiles set pathway = 'moon-base' where id = '33333333-3333-3333-3333-333333333333';
\echo '-- P3 a player cannot change someone else''s pathway (UPDATE 0)'
update public.profiles set pathway = 'startup' where id = '44444444-4444-4444-4444-444444444444';
reset role;
\echo '-- P4 result: P startup, Q empty'
select display_name, pathway from public.profiles where id in ('33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444') order by 1;
delete from auth.users where id in ('33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444');
