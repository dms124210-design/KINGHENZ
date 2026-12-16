-- KINGHENZ V4 Supabase persistent state migration.
-- Safe for both a fresh table and the legacy bigint-id/data table.
-- Run in the SAME Supabase project whose URL is configured in Vercel.

BEGIN;

CREATE TABLE IF NOT EXISTS public.app_state (
  key text,
  value jsonb NOT NULL DEFAULT 'null'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Upgrade older app_state tables without dropping their existing rows.
ALTER TABLE public.app_state
  ADD COLUMN IF NOT EXISTS key text;

ALTER TABLE public.app_state
  ADD COLUMN IF NOT EXISTS value jsonb;

ALTER TABLE public.app_state
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- Preserve legacy JSON content where the new value column is empty.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='app_state'
      AND column_name='data'
  ) THEN
    EXECUTE 'UPDATE public.app_state SET value = data WHERE value IS NULL';
  END IF;
END $$;

UPDATE public.app_state SET value = 'null'::jsonb WHERE value IS NULL;
ALTER TABLE public.app_state ALTER COLUMN value SET DEFAULT 'null'::jsonb;
ALTER TABLE public.app_state ALTER COLUMN value SET NOT NULL;
ALTER TABLE public.app_state ALTER COLUMN updated_at SET DEFAULT now();

-- Keep legacy id primary keys intact; make sure the key used by upsert is unique.
CREATE UNIQUE INDEX IF NOT EXISTS app_state_key_uidx
  ON public.app_state (key);

ALTER TABLE public.app_state ENABLE ROW LEVEL SECURITY;

-- CRITICAL: PostgREST still requires SQL table privileges in addition to
-- the service role's RLS bypass. The server uses SUPABASE_SECRET_KEY only.
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.app_state TO service_role;

CREATE INDEX IF NOT EXISTS app_state_updated_at_idx
  ON public.app_state (updated_at DESC);

INSERT INTO public.app_state (key, value, updated_at)
VALUES ('app-version',
        '{"name":"KINGHENZ V4","version":"v3.0.7"}'::jsonb,
        now())
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.bump_king_md_version()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_data jsonb;
  current_version text;
  parts integer[];
  next_version text;
  result jsonb;
BEGIN
  INSERT INTO public.app_state (key, value, updated_at)
  VALUES ('app-version', '{"name":"KINGHENZ V4","version":"v3.0.7"}'::jsonb, now())
  ON CONFLICT (key) DO NOTHING;

  SELECT value INTO current_data
  FROM public.app_state WHERE key = 'app-version' FOR UPDATE;

  current_version := coalesce(current_data->>'version', 'v3.0.7');
  IF current_version ~ '^v[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$' THEN
    current_version := 'v3.0.7';
  END IF;
  IF current_version !~ '^v[0-9]+\.[0-9]+\.[0-9]+$' THEN
    RAISE EXCEPTION 'Invalid KING MD version format: %', current_version;
  END IF;

  parts := string_to_array(substr(current_version, 2), '.')::integer[];
  parts[3] := parts[3] + 1;
  IF parts[3] >= 100 THEN
    parts[3] := 0;
    parts[2] := parts[2] + 1;
  END IF;
  IF parts[2] >= 100 THEN
    parts[2] := 0;
    parts[1] := parts[1] + 1;
  END IF;

  next_version := 'v' || array_to_string(parts, '.');
  result := jsonb_build_object(
    'name', 'KINGHENZ V4',
    'version', next_version,
    'updatedAt', now()
  );
  UPDATE public.app_state
  SET value = result, updated_at = now()
  WHERE key = 'app-version';
  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.bump_king_md_version()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bump_king_md_version()
  TO service_role;

COMMIT;
