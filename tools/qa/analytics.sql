-- Play analytics read-out (supabase/migrations/0004_events.sql, 0005_events_names.sql). Read-only: run each block in the
-- Supabase SQL editor (as postgres; the API cannot read the table). One row per install = one phone.
-- The window is the last 30 days; change it in `w` at the top of each block.

-- 1. Who is in the data: phones, TestFlight or not, builds, first and last event
with w as (select now() - interval '30 days' as since)
select count(distinct install) as phones, count(*) as events, bool_or(tf) as any_testflight, bool_and(tf) as all_testflight,
       min(build) as oldest_build, max(build) as newest_build, min(at) as first_event, max(at) as last_event
from events, w where at >= w.since;

-- 2. First-run funnel: of the phones that opened the app for the first time, how many got to each step
with w as (select now() - interval '30 days' as since),
firsts as (select distinct install from events, w where at >= w.since and name = 'open' and (data->>'first')::boolean),
steps as (
  select 'a. opened for the first time' as step, count(*) as phones from firsts
  union all select 'b. started level 1', count(distinct e.install) from events e join firsts f using (install) where e.name = 'start' and e.data->>'level' = 'L1'
  union all select 'c. tutorial step ' || s.k, count(distinct e.install) from events e join firsts f using (install),
    generate_series(1, 7) s(k) where e.name = 'tutorial' and (e.data->>'step')::int >= s.k group by s.k
  union all select 'd. skipped the tutorial', count(distinct e.install) from events e join firsts f using (install) where e.name = 'tutorial' and (e.data->>'skip')::boolean
  union all select 'e. finished level 1', count(distinct e.install) from events e join firsts f using (install) where e.name = 'end' and e.data->>'level' = 'L1'
  union all select 'f. cleared level 1', count(distinct e.install) from events e join firsts f using (install) where e.name = 'end' and e.data->>'level' = 'L1' and (e.data->>'cleared')::boolean
  union all select 'g. started level 2', count(distinct e.install) from events e join firsts f using (install) where e.name = 'start' and e.data->>'level' = 'L2'
  union all select 'h. started level 5', count(distinct e.install) from events e join firsts f using (install) where e.name = 'start' and e.data->>'level' = 'L5'
  union all select 'i. came back another day', count(*) from firsts f where exists (select 1 from events e where e.install = f.install and e.name = 'open'
    and e.ts::date > (select min(ts)::date from events x where x.install = f.install)))
select * from steps order by step;

-- 3. Levels by fail rate (main ladder): runs, clears, quits mid-run, mean stars, median score
with w as (select now() - interval '30 days' as since),
ends as (select data->>'level' as level, (data->>'cleared')::boolean as cleared, (data->>'stars')::int as stars, (data->>'score')::numeric as score
         from events, w where at >= w.since and name = 'end' and coalesce(data->>'list', 'main') = 'main'),
quits as (select data->>'level' as level, count(*) as quits from events, w where at >= w.since and name = 'quit' group by 1)
select e.level, count(*) as runs, sum(e.cleared::int) as clears, round(100.0 * (1 - avg(e.cleared::int)), 0) as fail_pct,
       coalesce(q.quits, 0) as quits, round(avg(e.stars), 2) as mean_stars, percentile_cont(0.5) within group (order by e.score) as median_score
from ends e left join quits q using (level)
group by e.level, q.quits having count(*) >= 3
order by fail_pct desc, runs desc limit 30;

-- 4. Where people stop: the last level each phone started (more phones stopping at one level = a wall)
with w as (select now() - interval '30 days' as since),
last as (select distinct on (install) install, data->>'level' as level from events, w
         where at >= w.since and name = 'start' order by install, ts desc)
select level, count(*) as phones_stopped_here from last group by level order by phones_stopped_here desc limit 15;

-- 5. Errors: the most frequent script errors
with w as (select now() - interval '30 days' as since)
select data->>'msg' as message, data->>'src' as file, data->>'line' as line, count(*) as times, count(distinct install) as phones, max(build) as newest_build
from events, w where at >= w.since and name = 'error' group by 1, 2, 3 order by times desc limit 15;
