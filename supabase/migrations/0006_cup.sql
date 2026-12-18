-- The weekly cup (stages.js cupLevel): one map a week for everyone, ranked on one board of all players.
-- A cup score is an ordinary best score whose level id carries the week ('cup-2026-W51'), so it travels the same way
-- as every other best (account.js sync -> submit_scores) and an anonymous player who links Apple keeps it.
-- Applied by hand in the dashboard SQL Editor; supabase/tests/cup_check.sql checks it. Needs only 0001 and 0002.

-- The week, in Korean time, as ISO year and week: '2026-W51'. Same as stages.js cupWeek on the phone.
-- (0003_weekly.sql defines the same function but was never applied; this one stands on its own.)
create or replace function public.week_key() returns text
language sql stable as $$ select to_char(now() at time zone 'Asia/Seoul', 'IYYY-"W"IW') $$;

-- Best scores go in only through this function (no more direct writes to the table, see the grants below).
-- Cup ids are taken only for this week, and only up to 1,000,000, past what a run can honestly make: the play bot's
-- weekly-cup runs on all 26 maps (Dec 2026) scored 22,787 to 291,119, and a skilled player beats the bot.
create or replace function public.submit_scores(p_scores jsonb) returns void
language sql security definer set search_path = public as $$
  insert into public.scores (user_id, level_id, score)
  select auth.uid(), key, (value #>> '{}')::integer
  from jsonb_each(p_scores)
  -- whole non-negative numbers up to 9 digits only; anything else is skipped rather than failing the batch
  where auth.uid() is not null
    and char_length(key) <= 16 and jsonb_typeof(value) = 'number' and (value #>> '{}') ~ '^[0-9]{1,9}$'
    and (key not like 'cup-%' or (key = 'cup-' || public.week_key() and (value #>> '{}')::integer <= 1000000))
  on conflict (user_id, level_id) do update
    set score = greatest(scores.score, excluded.score), updated_at = now()
    where excluded.score > scores.score;
$$;

-- The single-level form (0001) goes through the same rules.
create or replace function public.submit_score(p_level text, p_score integer) returns void
language sql security definer set search_path = public as $$
  select public.submit_scores(jsonb_build_object(p_level, p_score));
$$;

-- A player still reads their own rows, but can no longer write a score past the rules above.
revoke insert, update on public.scores from authenticated;

-- Everyone on one level: the top 50 (ties share a place, the earlier score first) and my own row if I am further down.
-- Nicknames and numbers only: no ids leave the database.
create or replace function public.level_ranking(p_level text)
returns table (rank integer, nickname text, score integer, is_me boolean)
language sql security definer set search_path = public stable as $$
  with r as (
    select (rank() over (order by s.score desc, s.updated_at asc))::integer as rank, p.nickname, s.score,
           s.user_id = auth.uid() as is_me
    from public.scores s join public.profiles p on p.id = s.user_id
    where s.level_id = p_level
  )
  select r.rank, r.nickname, r.score, r.is_me from r where r.rank <= 50 or r.is_me order by r.rank, r.is_me desc limit 60;
$$;

revoke all on function public.week_key() from public, anon;
revoke all on function public.submit_scores(jsonb) from public, anon;
revoke all on function public.submit_score(text, integer) from public, anon;
revoke all on function public.level_ranking(text) from public, anon;
grant execute on function public.week_key(), public.submit_scores(jsonb), public.submit_score(text, integer),
  public.level_ranking(text) to authenticated;
