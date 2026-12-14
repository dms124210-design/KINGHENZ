'use strict';
/*
 * KINGHENZ V4 - CENTRAL CONFIGURATION
 * ---------------------------------------------------------------------------
 * Every key and setting the server needs lives in THIS FILE (server-side only,
 * never sent to the browser). You do not have to add variables in Railway,
 * Render, Vercel or any other hosting dashboard.
 *
 * Optional overrides:
 *   - config.local.js  (same shape, git-ignored) is loaded first and wins.
 *   - Environment variables still win if they exist, so an older deployment
 *     that already has them configured keeps working unchanged.
 *
 * After editing this file, restart the server (Railway/Render do it for you
 * when you deploy the new code).
 */

let local = {};
try { local = require('./config.local'); } catch (_) { local = {}; }
local = local && typeof local === 'object' ? local : {};

function firstText() {
  for (let i = 0; i < arguments.length; i++) {
    const value = arguments[i];
    if (value === null || value === undefined) continue;
    const text = String(value).trim();
    if (text && !/^PASTE_/i.test(text) && !/^replace-with/i.test(text)) return text;
  }
  return '';
}
function firstNumber() {
  for (let i = 0; i < arguments.length; i++) {
    const value = Number(arguments[i]);
    if (Number.isFinite(value) && value !== 0) return value;
  }
  return 0;
}
function listText() {
  const collected = [];
  for (let i = 0; i < arguments.length; i++) {
    const value = arguments[i];
    if (value === null || value === undefined || value === '') continue;
    const items = Array.isArray(value) ? value : String(value).split(/[\n,;]+/);
    for (const item of items) {
      const text = String(item || '').trim().replace(/[\/]+$/, '');
      if (!text || /^PASTE_/i.test(text) || /^replace-with/i.test(text) || /^put link here$/i.test(text)) continue;
      if (!collected.includes(text)) collected.push(text);
    }
  }
  return collected;
}

const PREMIUM_PRICE_PER_MONTH = firstNumber(process.env.PREMIUM_PRICE_KSH, local.PREMIUM_PRICE_KSH, 100);
const COIN_RATE_PER_COIN = firstNumber(process.env.COIN_RATE_KSH, local.COIN_RATE_KSH, 2);

const MPESA = Object.assign({
  // 'manual'  -> the buyer sends the money with M-Pesa and submits the M-Pesa
  //              transaction code; an admin approves it (works with any phone,
  //              no Daraja account needed).
  // 'daraja'  -> Safaricom Daraja STK Push: the buyer gets the M-Pesa prompt on
  //              the phone and the payment is confirmed automatically.
  mode: 'manual',
  consumerKey: '',
  consumerSecret: '',
  passkey: '',
  shortcode: '',            // Paybill / Till number used for STK Push
  shortcodeType: 'paybill', // 'paybill' or 'till'
  transactionType: 'CustomerPayBillOnline',
  callbackUrl: '',          // https://your-app-domain/api/mpesa/callback
  paybill: '',              // shown to the buyer in manual mode (optional)
  till: '',                 // shown to the buyer in manual mode (optional)
  accountName: 'KINGHENZ'
}, (local.MPESA && typeof local.MPESA === 'object') ? local.MPESA : {});

const AI = Object.assign({
  // Any OpenAI-compatible endpoint works: Groq, OpenAI, OpenRouter, Together...
  // Leave apiKey empty to use the built-in FAQ answers (always available).
  provider: 'groq',
  baseUrl: 'https://api.groq.com/openai/v1',
  apiKey: '',
  model: 'llama-3.3-70b-versatile',
  maxTokens: 700,
  temperature: 0.7,
  timeoutMs: 20000
}, (local.AI && typeof local.AI === 'object') ? local.AI : {});

const OAUTH = Object.assign({
  appUrl: 'https://kinghenz.vercel.app',
  google: { clientId: '', clientSecret: '' },
  github: { clientId: 'Ov23liJ50Mb4UxmKwykU', clientSecret: '2b0d98f1e80f30598f76c35d41758d0f8eb82849' }
}, (local.OAUTH && typeof local.OAUTH === 'object') ? local.OAUTH : {});

module.exports = Object.freeze({
  APP_NAME: 'KINGHENZ V4',
  // Public address of this app (used for OAuth callbacks). Leave empty to use
  // the hosting provider's URL automatically.
  APP_URL: firstText(process.env.APP_URL, local.APP_URL),

  // -------------------------------------------------------------------------
  // SUPABASE (persistent database - keeps users, coins, payments, settings)
  // -------------------------------------------------------------------------
  SUPABASE_URL: firstText(process.env.SUPABASE_URL, local.SUPABASE_URL, 'https://hqtufpkvikwobhqxdcfo.supabase.co'),
  // Paste the SERVICE ROLE (secret) key from Supabase -> Project Settings ->
  // API Keys here. It starts with "sb_secret_" (new projects) or "eyJ..."
  // (legacy JWT). Never put the anon/publishable key in this field.
  SUPABASE_SECRET_KEY: firstText(
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.SUPABASE_SECRET_KEY,
    local.SUPABASE_SECRET_KEY,
    'sb_secret_8CHFOlVcNIoLcSe-u6wUXg_7xcfdM5E'
  ),

  // -------------------------------------------------------------------------
  // SESSIONS + BOT BRIDGE
  // -------------------------------------------------------------------------
  // Stable secret so people stay signed in after a restart/redeploy.
  JWT_SECRET: firstText(process.env.JWT_SECRET, local.JWT_SECRET,
    'KINGMD-WEBSITE-SESSION-SECRET-2026-7d87fd1b740f3cc5f7be31b5253852c5'),
  // Must be EXACTLY the same value as PAIR_BRIDGE_KEY on the KING MD bot
  // server (copy this same line there). A random key is already set here.
  PAIR_BRIDGE_KEY: firstText(process.env.PAIR_BRIDGE_KEY, local.PAIR_BRIDGE_KEY, 'xuAR_z5HdEeQWdwgItBQMa8FNMVNMpHJ_S0OUZeG2rnhO5ckpsuxf3pdCyo51G5t'),

  // -------------------------------------------------------------------------
  // OWNER / ADMIN
  // -------------------------------------------------------------------------
  // This number is the owner (admin, Premium, blue tick) of the platform.
  // These defaults remain active on Vercel. Optional comma-separated
  // environment overrides are supported without requiring dashboard setup.
  OWNER_PHONES: listText(process.env.OWNER_PHONES, process.env.OWNER_PHONE, process.env.ADMIN_NUMBER, local.OWNER_PHONES, ['254726476468']),
  OWNER_EMAILS: listText(process.env.OWNER_EMAILS, process.env.OWNER_EMAIL, local.OWNER_EMAILS, ['affiliateguru547@gmail.com', 'kred61601@gmail.com']),
  OWNER_GITHUB_USERNAMES: listText(process.env.OWNER_GITHUB_USERNAMES, process.env.OWNER_GITHUB_USERNAME, local.OWNER_GITHUB_USERNAMES, ['dms124210-design']),
  // Coins the owner account always has (it is topped back up to this amount).
  ADMIN_START_COINS: firstNumber(process.env.ADMIN_START_COINS, local.ADMIN_START_COINS, 20000),
  ADMIN_DOB: firstText(process.env.ADMIN_DOB, local.ADMIN_DOB, '2006-06-10'),
  ADMIN_PIN: firstText(process.env.ADMIN_PIN, local.ADMIN_PIN, '482917'),

  // -------------------------------------------------------------------------
  // PREMIUM + COINS (displayed and charged in Kenyan Shillings)
  // -------------------------------------------------------------------------
  PREMIUM_PRICE_KSH: PREMIUM_PRICE_PER_MONTH,   // 1 month = KSh 100
  PREMIUM_MAX_MONTHS: 2,                        // 2 months = KSh 200
  PREMIUM_CURRENCY: 'KES',
  PREMIUM_SYMBOL: 'KSh ',
  COIN_RATE_KSH: COIN_RATE_PER_COIN,            // KSh 2 per coin
  COIN_MIN: 5,
  COIN_PACKS: {
    '100': { coins: 100, ksh: 200 },
    '500': { coins: 500, ksh: 900 },
    '1000': { coins: 1000, ksh: 1700 },
    '5000': { coins: 5000, ksh: 8000 }
  },

  // -------------------------------------------------------------------------
  // PAYMENTS - M-PESA (live). Other countries: coming soon.
  // -------------------------------------------------------------------------
  // Money is received on this M-Pesa number. This is the owner's number.
  OWNER_MPESA_NUMBER: firstText(process.env.OWNER_MPESA_NUMBER, local.OWNER_MPESA_NUMBER, '254726476468'),
  MPESA: MPESA,
  PAYMENTS_LIVE_COUNTRIES: ['KE'],

  // -------------------------------------------------------------------------
  // AI ASSISTANT (community @AI, support chat, admin chats)
  // -------------------------------------------------------------------------
  AI: AI,
  AI_USERNAME: 'KINGHENZ_AI',
  AI_DISPLAY_NAME: 'KINGHENZ V4 AI',

  // -------------------------------------------------------------------------
  // OPTIONAL INTEGRATIONS
  // -------------------------------------------------------------------------
  TELEGRAM_BOT_TOKEN: firstText(process.env.TELEGRAM_BOT_TOKEN, local.TELEGRAM_BOT_TOKEN, ''),
  TELEGRAM_CHAT_ID: firstText(process.env.TELEGRAM_CHAT_ID, local.TELEGRAM_CHAT_ID, ''),
  OAUTH: OAUTH,

  // Bot engine servers (comma separated, optional extra fallbacks)
  ENGINE_URLS: listText(process.env.SERVERS, process.env.SERVER_URLS, process.env.SERVER_URL, process.env.ENGINE_URLS, process.env.ENGINE_URL, local.ENGINE_URLS, ['kingmd-v4.up.railway.app', 'kingmd-v4-254.up.railway.app', 'zippy-wonder-production-ac76d924.up.railway.app', 'kingmd-v4-production.up.railway.app'])
});
