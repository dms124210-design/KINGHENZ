'use strict';
// Server-side Supabase client. Never import this file from browser code.
// Environment configuration takes priority; config.js remains the file-based fallback.
const { createClient } = require('@supabase/supabase-js');
const publicConfig = require('./config');

function firstNonEmpty(values) {
  for (const value of values) {
    const text = String(value == null ? '' : value).trim();
    if (text) return text;
  }
  return '';
}
const SUPABASE_URL = firstNonEmpty([process.env.SUPABASE_URL, publicConfig.SUPABASE_URL]).replace(/\/+$/, '');
const SUPABASE_SERVICE_ROLE_KEY = firstNonEmpty([
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  process.env.SUPABASE_SECRET_KEY,
  process.env.SUPABASE_KEY,
  publicConfig.SUPABASE_SERVICE_ROLE_KEY,
  publicConfig.SUPABASE_SECRET_KEY,
  publicConfig.SUPABASE_KEY
]);
const hasProjectUrl = /^https:\/\/[^/]+\.supabase\.co$/.test(SUPABASE_URL);
const SUPABASE_CONFIGURED = Boolean(hasProjectUrl && SUPABASE_SERVICE_ROLE_KEY);
const SUPABASE_CONFIG_SOURCE = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_KEY
  ? 'environment'
  : (publicConfig.SUPABASE_SERVICE_ROLE_KEY || publicConfig.SUPABASE_SECRET_KEY || publicConfig.SUPABASE_KEY ? 'config.js' : 'missing');

function createSupabaseClient() {
  if (!SUPABASE_CONFIGURED) return null;
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { 'x-application-name': 'KINGHENZ-V4' } }
  });
}

module.exports = {
  createSupabaseClient,
  SUPABASE_CONFIGURED,
  SUPABASE_CONFIG_SOURCE,
  SUPABASE_URL
};
