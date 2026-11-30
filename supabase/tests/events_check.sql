-- Layer: Integration — the analytics sink (0004_events.sql) against the real Supabase database.
-- Run in the SQL editor (as postgres). It logs a few events as a guest, checks what was kept and that nobody can
-- read or write the table directly, deletes its rows at the end, and returns one row per check; every `ok` must be true.
create temp table r (n serial, check_name text, ok boolean, detail text);
grant all on r to authenticated, anon; grant usage on sequence r_n_seq to authenticated, anon;

set role anon;
insert into r (check_name, ok, detail) select 'guest logs a batch; unknown name dropped', k = 2, k::text from (select public.log_events(
  '0000aaaa-0000-0000-0000-00000000c4ec', 123, true,
  jsonb_build_array(
    jsonb_build_object('n', 'open', 't', (extract(epoch from now()) * 1000)::bigint, 'd', jsonb_build_object('first', true)),
    jsonb_build_object('n', 'end', 't', (extract(epoch from now()) * 1000)::bigint, 'd', jsonb_build_object('level', 'L1', 'stars', 2)),
    jsonb_build_object('n', 'buy_everything', 't', (extract(epoch from now()) * 1000)::bigint))) k) x;
insert into r (check_name, ok, detail) select 'bad install id rejected', public.log_events('not an id', 1, false,
  '[{"n":"open","t":1700000000000}]') = 0, 'kept 0';
insert into r (check_name, ok, detail) select 'over 50 events rejected', public.log_events('0000aaaa-0000-0000-0000-00000000c4ec', 1, false,
  (select jsonb_agg(jsonb_build_object('n', 'open', 't', 1700000000000)) from generate_series(1, 51))) = 0, 'kept 0';
insert into r (check_name, ok, detail) select 'payload over 1 KB dropped', public.log_events('0000aaaa-0000-0000-0000-00000000c4ec', 1, false,
  jsonb_build_array(jsonb_build_object('n', 'error', 't', 1700000000000, 'd', jsonb_build_object('msg', repeat('x', 2000))))) = 0, 'kept 0';
do $$ begin
  perform count(*) from public.events;
  insert into r (check_name, ok, detail) values ('guest cannot read events', false, 'read');
exception when others then insert into r (check_name, ok, detail) values ('guest cannot read events', true, sqlerrm); end $$;
do $$ begin
  insert into public.events (ts, install, name) values (now(), '0000aaaa-0000-0000-0000-00000000c4ec', 'open');
  insert into r (check_name, ok, detail) values ('guest cannot insert directly', false, 'inserted');
exception when others then insert into r (check_name, ok, detail) values ('guest cannot insert directly', true, sqlerrm); end $$;
reset role;

insert into r (check_name, ok, detail) select 'kept rows carry build, tf and a clamped time', count(*) = 2 and bool_and(build = 123 and tf and ts > now() - interval '2 days'), count(*)::text
  from public.events where install = '0000aaaa-0000-0000-0000-00000000c4ec';
delete from public.events where install = '0000aaaa-0000-0000-0000-00000000c4ec';
insert into r (check_name, ok, detail) select 'test rows removed', count(*) = 0, count(*)::text from public.events where install = '0000aaaa-0000-0000-0000-00000000c4ec';
select * from r order by n;
