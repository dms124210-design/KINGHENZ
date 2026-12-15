-- KINGHENZ V4 persistent application state table
-- Run once in Supabase Dashboard -> SQL Editor for the project already
-- configured in config.js. The server uses the service-role key and bypasses RLS.
create table if not exists public.app_state (
  key text primary key,
  value jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.app_state enable row level security;
grant all on table public.app_state to service_role;
