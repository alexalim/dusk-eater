-- Layer: Integration — the weekly cup (migration 0006) against the real Supabase database.
-- Run in the SQL editor (as postgres) after 0006_cup.sql. Two throwaway players, deleted at the end; every `ok` must be true.
create temp table r6 (n serial, check_name text, ok boolean, detail text);
grant all on r6 to authenticated, anon; grant usage on sequence r6_n_seq to authenticated, anon;
insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'authenticated', 'authenticated', 'c1@rls-test.invalid'),
  ('00000000-0000-0000-0000-0000000000c2', 'authenticated', 'authenticated', 'c2@rls-test.invalid');
update public.profiles set nickname = '대회1' where id = '00000000-0000-0000-0000-0000000000c1';
update public.profiles set nickname = '대회2' where id = '00000000-0000-0000-0000-0000000000c2';
create temp table wk as select 'cup-' || public.week_key() as id;
grant select on wk to authenticated;
insert into r6 (check_name, ok, detail) select 'week key looks like 2026-W51', public.week_key() ~ '^[0-9]{4}-W[0-9]{2}$', public.week_key();

-- as player 1
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}', false);
select public.submit_scores(jsonb_build_object((select id from wk), 5000, 'cup-2020-W01', 100, 'L1', 700));
select public.submit_scores(jsonb_build_object((select id from wk), 1000001)); -- over the cap: ignored
insert into r6 (check_name, ok, detail) select 'this week kept, old week and over-cap dropped',
  string_agg(level_id || '=' || score, ',' order by level_id collate "C") = 'L1=700,' || (select id from wk) || '=5000', string_agg(level_id || '=' || score, ',' order by level_id collate "C") from public.scores;
do $$ begin insert into public.scores (user_id, level_id, score) values (auth.uid(), 'L9', 1); insert into r6 (check_name, ok, detail) values ('no direct insert', false, 'inserted');
exception when others then insert into r6 (check_name, ok, detail) values ('no direct insert', true, sqlerrm); end $$;
do $$ begin update public.scores set score = 9 where level_id = 'L1'; insert into r6 (check_name, ok, detail) values ('no direct update', false, 'updated');
exception when others then insert into r6 (check_name, ok, detail) values ('no direct update', true, sqlerrm); end $$;

-- as player 2
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}', false);
select public.submit_score((select id from wk), 6000);
insert into r6 (check_name, ok, detail) select 'ranking: 2 first, 1 second, me marked',
  string_agg(rank || nickname || score || is_me, ',' order by rank) = '1대회26000true,2대회15000false',
  string_agg(rank || nickname || score || is_me, ',' order by rank) from public.level_ranking((select id from wk));

-- as a guest
set role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', false);
do $$ begin perform public.level_ranking('L1'); insert into r6 (check_name, ok, detail) values ('guest cannot read the board', false, 'called');
exception when others then insert into r6 (check_name, ok, detail) values ('guest cannot read the board', true, sqlerrm); end $$;

reset role;
insert into r6 (check_name, ok, detail) select 'update was refused (L1 still 700)', score = 700, score::text from public.scores
  where user_id = '00000000-0000-0000-0000-0000000000c1' and level_id = 'L1';
delete from auth.users where id in ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000c2');
insert into r6 (check_name, ok, detail) select 'cleanup', (select count(*) from public.scores where user_id in ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000c2'))
  + (select count(*) from auth.users where email like '%@rls-test.invalid') = 0, 'ok';
select n, check_name, ok, left(detail, 70) as detail from r6 order by n;
