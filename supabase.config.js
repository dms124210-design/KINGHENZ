'use strict';
// Server-only Supabase client. Never import this file from browser code.
// Environment variables take priority; config.js is the supported file fallback.
const { createClient } = require('@supabase/supabase-js');
const publicConfig = require('./config');

function firstNonEmpty(values) {
  for (const value of values) {
    const text = String(value == null ? '' : value).trim();
    if (text && !/^PASTE_|^SET_A_/i.test(text)) return text;
  }
  return '';
}
const SUPABASE_URL = firstNonEmpty([
  process.env.SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  publicConfig.SUPABASE_URL
]).replace(/\/+$/, '');
const SUPABASE_SERVICE_ROLE_KEY = firstNonEmpty([
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  process.env.SUPABASE_SECRET_KEY,
  publicConfig.SUPABASE_SERVICE_ROLE_KEY,
  publicConfig.SUPABASE_SECRET_KEY
]);
const hasProjectUrl = /^https:\/\/[^/]+\.supabase\.co$/i.test(SUPABASE_URL);
// Supabase currently supports legacy service_role JWTs and the newer sb_secret keys.
const hasServerSecret = /^(sb_secret_[A-Za-z0-9_-]{20,}|eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.test(SUPABASE_SERVICE_ROLE_KEY);
const SUPABASE_CONFIGURED = Boolean(hasProjectUrl && hasServerSecret);
const SUPABASE_CONFIG_SOURCE = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)
  ? 'environment'
  : (publicConfig.SUPABASE_SERVICE_ROLE_KEY || publicConfig.SUPABASE_SECRET_KEY) && hasServerSecret ? 'config.js' : 'missing';

function createSupabaseClient() {
  if (!SUPABASE_CONFIGURED) return null;
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { 'x-application-name': 'KINGHENZ-V4' } }
  });
}

module.exports = { createSupabaseClient, SUPABASE_CONFIGURED, SUPABASE_CONFIG_SOURCE, SUPABASE_URL };
