-- Play analytics (QA report, item 4): what the game could not measure before. First-run drop-off, tutorial steps,
-- level fail rates and JS errors, keyed by a random install id that is not the account (it is never joined to
-- auth.users and leaves no trace on the player's profile).
-- Write-only from the app: no role can read the table through the API; the developer reads it in the dashboard.
-- The app sends batches through log_events. Names are on an allowlist, and batches and payloads are capped.

create table public.events (
  id       bigserial primary key,
  at       timestamptz not null default now(), -- when the server got it
  ts       timestamptz not null,               -- when it happened on the phone (clamped to the last two days)
  install  text not null,
  build    integer not null default 0,
  tf       boolean not null default false,     -- a TestFlight build
  name     text not null,
  data     jsonb not null default '{}'
);
alter table public.events enable row level security; -- and no policies: nothing reads or writes it directly
revoke all on public.events from anon, authenticated;
create index events_name_at on public.events (name, at);
create index events_install on public.events (install, ts);

-- p_events: [{ "n": name, "t": epoch ms, "d": { ... } }, ...] (at most 50, each payload at most 1 KB).
-- Returns how many were kept; unknown names and oversized payloads are dropped, not errors.
create function public.log_events(p_install text, p_build integer, p_tf boolean, p_events jsonb)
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
    and e->>'n' in ('open', 'onboard', 'daily', 'tutorial', 'start', 'end', 'quit', 'error')
    and (e->>'t') ~ '^[0-9]{10,14}(\.[0-9]+)?$'
    and pg_column_size(coalesce(e->'d', '{}'::jsonb)) <= 1024;
  get diagnostics kept = row_count;
  return kept;
end $$;
revoke all on function public.log_events(text, integer, boolean, jsonb) from public;
grant execute on function public.log_events(text, integer, boolean, jsonb) to anon, authenticated;
