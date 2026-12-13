// Server-only secrets are read from deployment variables first, then config.js.
// Replace the placeholders in config.js before deploying. PAIR_BRIDGE_KEY must
// also be changed to the same new value in the bot-engine deployment.
const APP_CONFIG = require('./config');
function usableSecret(value) { const text = String(value || '').trim(); return text && !/^SET_A_|^PASTE_/i.test(text) ? text : ''; }
const PAIR_BRIDGE_KEY = usableSecret(process.env.PAIR_BRIDGE_KEY || APP_CONFIG.PAIR_BRIDGE_KEY);
const JWT_SECRET = usableSecret(process.env.JWT_SECRET || APP_CONFIG.JWT_SECRET);
const PRIMARY_SERVER_URL = 'kingmd-v4.up.railway.app';
const CONFIGURED_SERVER_URLS = (process.env.SERVERS || process.env.SERVER_URLS || process.env.SERVER_URL || process.env.ENGINE_URLS || [
  '',
  '',
  ''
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
