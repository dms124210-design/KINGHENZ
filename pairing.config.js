const PAIR_BRIDGE_KEY = 'xuAR_z5HdEeQWdwgItBQMa8FNMVNMpHJ_S0OUZeG2rnhO5ckpsuxf3pdCyo51G5t';
const JWT_SECRET = process.env.JWT_SECRET || 'KINGMD-WEBSITE-SESSION-SECRET-2026-7d87fd1b740f3cc5f7be31b5253852c5';
const PRIMARY_SERVER_URL = 'https://kinghenz4.onrender.com';
// Keep ten empty extension slots for additional bot servers. Add URLs here
// when those engine deployments are ready, or provide them through SERVERS.
const ADDITIONAL_SERVER_SLOTS = ['', '', '', '', '', '', '', '', '', ''];
const CONFIGURED_SERVER_URLS = (process.env.SERVERS || process.env.SERVER_URLS || process.env.SERVER_URL || process.env.ENGINE_URLS || '')
  .split(',')
  .map(value => String(value || '').trim())
  .filter(Boolean)
  .map(value => (/^https?:\/\//i.test(value) ? value : 'https://' + value).replace(/\/+$/, ''));
// The only built-in destination is the requested Render bot server.
// The ten blank slots are intentionally inactive until populated.
const ENGINE_URLS = [...new Set([PRIMARY_SERVER_URL, ...ADDITIONAL_SERVER_SLOTS, ...CONFIGURED_SERVER_URLS].filter(Boolean))];
const ENGINE_URL = process.env.SERVER_ID === 'SERVER-2' ? (ENGINE_URLS[1] || ENGINE_URLS[0]) : ENGINE_URLS[0];
// Export the configuration so server.js and other backend modules can use it.
module.exports = { PAIR_BRIDGE_KEY, JWT_SECRET, ENGINE_URL, ENGINE_URLS };
