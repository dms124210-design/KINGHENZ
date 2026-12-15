'use strict';

// Shared account-input helpers for the Vercel/Express authentication routes.
// Password hashes are created server-side; plaintext passwords are never stored.

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizeUsername(value) {
  return String(value || '').trim().replace(/^@/, '');
}

function validateRegistration(input) {
  const body = input && typeof input === 'object' ? input : {};
  const name = String(body.name || '').trim().replace(/\s+/g, ' ');
  const email = normalizeEmail(body.email);
  // The registration form intentionally asks only for name, email and password.
  // Derive a safe initial username when the optional username field is absent.
  const suppliedUsername = normalizeUsername(body.username);
  let username;
  if (suppliedUsername) {
    username = suppliedUsername;
  } else {
    const usernameSource = (name || email.split('@')[0] || 'user').toLowerCase();
    username = usernameSource.replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '').slice(0, 20);
    if (username.length < 3) username = (username + 'user').slice(0, 20);
  }
  const password = String(body.password || '');
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  if (name.length < 2 || name.length > 60) {
    return { ok: false, error: 'Enter your name (2–60 characters).' };
  }
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return { ok: false, error: 'Username must be 3–20 letters, numbers or underscores.' };
  }
  if (password.length < 8 || password.length > 128) {
    return { ok: false, error: 'Password must be 8–128 characters.' };
  }
  return { ok: true, name, email, username, password };
}

async function hashPassword(password) {
  const bcrypt = require('bcryptjs');
  return bcrypt.hash(String(password), 12);
}

module.exports = { normalizeEmail, normalizeUsername, validateRegistration, hashPassword };
