'use strict';

// Vercel-only URL resolution. Railway and Render continue using APP_URL or
// oauth.config.json exactly as before.
function getVercelAppUrl() {
  const configured = String(
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || ''
  ).trim();
  if (!configured) return '';
  return (/^https?:\/\//i.test(configured) ? configured : 'https://' + configured)
    .replace(/\/+$/, '');
}

module.exports = { getVercelAppUrl };
