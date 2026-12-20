-- Usage-event checks. Run after local-stub.sql and all migrations.
\set ON_ERROR_STOP 0
\echo '-- E1 the server can record a guest event'
insert into public.events (anonymous_id, name, properties) values ('00000000-0000-0000-0000-0000000000e1', 'mission_started', '{"mission":"m01"}');
\echo '-- E2 unknown event names are refused (ERROR expected)'
insert into public.events (anonymous_id, name) values ('00000000-0000-0000-0000-0000000000e1', 'hacked');
\echo '-- E3 an event must belong to a player or a guest id (ERROR expected)'
insert into public.events (name) values ('mission_started');
\echo '-- E4 huge properties are refused (ERROR expected)'
insert into public.events (anonymous_id, name, properties) values ('00000000-0000-0000-0000-0000000000e1', 'mission_started', jsonb_build_object('x', repeat('a', 3000)));
\echo '-- E5 players and visitors cannot read or write events (ERRORs expected)'
set role authenticated; select count(*) from public.events; insert into public.events (anonymous_id, name) values (gen_random_uuid(), 'mission_started'); reset role;
set role anon; select count(*) from public.events; reset role;
\echo '-- E6 one row stored'
select count(*) from public.events;
