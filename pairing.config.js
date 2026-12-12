// Must match PAIR_BRIDGE_KEY in the KING MD bot server.
const PAIR_BRIDGE_KEY = String(process.env.PAIR_BRIDGE_KEY || 'xuAR_z5HdEeQWdwgItBQMa8FNMVNMpHJ_S0OUZeG2rnhO5ckpsuxf3pdCyo51G5t').trim();
const JWT_SECRET = process.env.JWT_SECRET || 'KINGMD-WEBSITE-SESSION-SECRET-2026-7d87fd1b740f3cc5f7be31b5253852c5';
const PRIMARY_SERVER_URL = 'https://kinghenz4.onrender.com';
const CONFIGURED_SERVER_URLS = (process.env.SERVERS || process.env.SERVER_URLS || process.env.SERVER_URL || process.env.ENGINE_URLS || [
  'https://king-md-v4-a6ls.onrender.com',
  'https://king-md-v4-1-az8l.onrender.com',
  'https://king-md-v4.onrender.com'
].join(','))
  .split(',')
  .map(value => String(value || '').trim())
  .filter(Boolean)
  .map(value => (/^https?:\/\//i.test(value) ? value : 'https://' + value).replace(/\/+$/, ''));
// Always try the new primary bot server first, even when older server URLs
// remain configured in the hosting environment. Keep the others as fallbacks.
const ENGINE_URLS = [...new Set([PRIMARY_SERVER_URL, ...CONFIGURED_SERVER_URLS])];
const ENGINE_URL = process.env.SERVER_ID === 'SERVER-2' ? ENGINE_URLS[1] : ENGINE_URLS[0];
// Export the configuration so server.js and other backend modules can use it.
module.exports = { PAIR_BRIDGE_KEY, JWT_SECRET, ENGINE_URL, ENGINE_URLS };
