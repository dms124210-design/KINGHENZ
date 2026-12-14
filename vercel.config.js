'use strict';
function getVercelAppUrl() {
  const host = String(process.env.VERCEL_URL || '').trim();
  if (!host) return '';
  return /^https?:\/\//i.test(host) ? host : 'https://' + host;
}
module.exports = { getVercelAppUrl };
