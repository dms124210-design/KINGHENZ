-- KINGHENZ V4 Supabase shared-state schema and safe upgrade.
-- Run the FULL script in Supabase Dashboard -> SQL Editor in the same project
-- whose URL/keys are configured in Vercel.
--
-- Important: CREATE TABLE IF NOT EXISTS does not add missing columns to an
-- older existing table. The ALTER statements below upgrade that table too.

create table if not exists public.app_state (
  key text primary key,
  value jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_state
  add column if not exists key text,
  add column if not exists value jsonb not null default 'null'::jsonb,
  add column if not exists updated_at timestamptz not null default now();

-- If an older table used a text id column for state names, preserve and map
-- recognized state rows. Unknown legacy rows are left untouched.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'app_state'
      and column_name = 'id'
  ) then
    execute $m$
      update public.app_state
      set key = id::text
      where key is null
        and id::text = any (array[
          'users','bots','servers','admin-controls','announcements','ratings',
          'reports','redeem-codes','private-support','v12-social','settings',
          'bot_passwords','payments','community-settings','community-messages',
          'premium_numbers','reacts','auto-react','managebot-settings',
          'hold-numbers','deployment-count','app-version'
        ]::text[])
    $m$;
  end if;
end $$;

-- A normal unique index allows multiple NULL legacy keys while supporting
-- PostgREST upsert(..., { onConflict: 'key' }) for all new keyed state rows.
create unique index if not exists app_state_key_uidx
  on public.app_state (key);
create index if not exists app_state_updated_at_idx
  on public.app_state (updated_at desc);

alter table public.app_state enable row level security;
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.app_state to service_role;

-- Atomic version counter shared by Vercel, Render, Railway and local update runs.
insert into public.app_state (key, value, updated_at)
values ('app-version', '{"name":"KINGHENZ V4","version":"v3.0.7"}'::jsonb, now())
on conflict (key) do nothing;

create or replace function public.bump_king_md_version()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  current_data jsonb;
  current_version text;
  parts integer[];
  next_version text;
  result jsonb;
begin
  insert into public.app_state (key, value, updated_at)
  values ('app-version', '{"name":"KINGHENZ V4","version":"v3.0.7"}'::jsonb, now())
  on conflict (key) do nothing;

  select value into current_data
  from public.app_state
  where key = 'app-version'
  for update;

  current_version := coalesce(current_data->>'version', 'v3.0.7');
  if current_version ~ '^v[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$' then
    current_version := 'v3.0.7';
  end if;
  if current_version !~ '^v[0-9]+\.[0-9]+\.[0-9]+$' then
    raise exception 'Invalid KINGHENZ version format: %', current_version;
  end if;

  parts := string_to_array(substr(current_version, 2), '.')::integer[];
  parts[3] := parts[3] + 1;
  if parts[3] >= 100 then
    parts[3] := 0;
    parts[2] := parts[2] + 1;
  end if;
  if parts[2] >= 100 then
    parts[2] := 0;
    parts[1] := parts[1] + 1;
  end if;

  next_version := 'v' || array_to_string(parts, '.');
  result := jsonb_build_object('name', 'KINGHENZ V4', 'version', next_version, 'updatedAt', now());
  update public.app_state
  set value = result, updated_at = now()
  where key = 'app-version';
  return result;
end;
$$;

revoke all on function public.bump_king_md_version() from public, anon, authenticated;
grant execute on function public.bump_king_md_version() to service_role;
