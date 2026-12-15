'use strict';

// Copy this file to config.local.js for local/self-hosted deployment.
// NEVER commit config.local.js or share its real service-role key.
module.exports = {
  SUPABASE_URL: 'https://YOUR_PROJECT_REF.supabase.co',
  SUPABASE_SECRET_KEY: 'PASTE_YOUR_SUPABASE_SERVICE_ROLE_KEY_HERE',
  JWT_SECRET: 'PASTE_A_LONG_RANDOM_SECRET_HERE',
  ENGINE_URLS: 'https://engine-one.example.com,https://engine-two.example.com',
  OAUTH: {
    github: { clientId: '', clientSecret: '' },
    google: { clientId: '', clientSecret: '' }
  }
};
