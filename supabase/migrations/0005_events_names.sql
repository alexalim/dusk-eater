-- Three events the app has sent since the story, the unlocks and the play hearts came in were never kept: the app's
-- allowlist (www/analytics.js NAMES) and this one both stopped at the eight of 0004, so `story` (a story part played),
-- `unlock` (a feature opened) and `hearts_out` (out of hearts) were dropped before they left the phone.
-- Same function as 0004, with the three names added. Safe in either order with the app: until this runs, the server
-- drops the new names as before.
create or replace function public.log_events(p_install text, p_build integer, p_tf boolean, p_events jsonb)
returns integer
language plpgsql security definer set search_path = public as $$
declare kept integer;
begin
  if p_install is null or p_install !~ '^[0-9a-f-]{16,40}$' then return 0; end if;
  if jsonb_typeof(p_events) <> 'array' or jsonb_array_length(p_events) > 50 then return 0; end if;
  insert into public.events (ts, install, build, tf, name, data)
  select greatest(now() - interval '2 days', least(now(), coalesce(to_timestamp((e->>'t')::double precision / 1000), now()))),
         p_install, greatest(0, least(coalesce(p_build, 0), 1000000)), coalesce(p_tf, false), e->>'n',
         case when jsonb_typeof(e->'d') = 'object' then e->'d' else '{}'::jsonb end
  from jsonb_array_elements(p_events) e
  where jsonb_typeof(e) = 'object'
    and e->>'n' in ('open', 'onboard', 'daily', 'tutorial', 'start', 'end', 'quit', 'error', 'story', 'unlock', 'hearts_out')
    and (e->>'t') ~ '^[0-9]{10,14}(\.[0-9]+)?$'
    and pg_column_size(coalesce(e->'d', '{}'::jsonb)) <= 1024;
  get diagnostics kept = row_count;
  return kept;
end $$;
revoke all on function public.log_events(text, integer, boolean, jsonb) from public;
grant execute on function public.log_events(text, integer, boolean, jsonb) to anon, authenticated;
