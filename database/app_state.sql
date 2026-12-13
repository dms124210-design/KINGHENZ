-- Run once in Supabase Dashboard -> SQL Editor.
-- The service-role key is used only by the server and bypasses RLS.
-- Shared durable state for announcements, settings, users, community, payments,
-- bot configuration and deployment history across all hosting platforms.
create table if not exists public.app_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;

-- Make sure the server-side secret/service role can access the state table.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.app_state to service_role;

-- Intentionally no anon/authenticated policies. Only the server-side
-- service-role key may read or write this table.
create index if not exists app_state_updated_at_idx
  on public.app_state (updated_at desc);

-- Atomic version counter shared by Vercel, Render, Railway and local update runs.
-- The service-role key used by the server/build script is the only permitted caller.
insert into public.app_state (key, value, updated_at)
values ('app-version', '{"name":"K̷I̷N̷G̷H̷E̷N̷Z̷ V4","version":"v3.0.7"}'::jsonb, now())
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
  -- Ensure a row exists, then lock it so concurrent deployments cannot issue the same version.
  insert into public.app_state (key, value, updated_at)
  values ('app-version', '{"name":"K̷I̷N̷G̷H̷E̷N̷Z̷ V4","version":"v3.0.7"}'::jsonb, now())
  on conflict (key) do nothing;

  select value into current_data
  from public.app_state
  where key = 'app-version'
  for update;

  current_version := coalesce(current_data->>'version', 'v3.0.7');
  -- Migrate the previous four-part counter to the v3.0.7 pre-deploy baseline.
  if current_version ~ '^v[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$' then
    current_version := 'v3.0.7';
  end if;
  if current_version !~ '^v[0-9]+\.[0-9]+\.[0-9]+$' then
    raise exception 'Invalid KING MD version format: %', current_version;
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
  result := jsonb_build_object('name', 'K̷I̷N̷G̷H̷E̷N̷Z̷ V4', 'version', next_version, 'updatedAt', now());
  update public.app_state
  set value = result, updated_at = now()
  where key = 'app-version';
  return result;
end;
$$;

revoke all on function public.bump_king_md_version() from public, anon, authenticated;
grant execute on function public.bump_king_md_version() to service_role;


-- Durable profile avatars and cover images. Files are uploaded only by the
-- server-side service-role client; public read URLs let profile cards render
-- without depending on a host's temporary filesystem.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kinghenz-media', 'kinghenz-media', true, 7340032,
        array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
