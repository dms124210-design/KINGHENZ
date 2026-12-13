'use strict';
// Explicit Vercel route for /api/auth/*.
// Authentication logic remains centralized in server.js so all hosts use the
// same email/password, registration, and OAuth behavior.
module.exports = require('../../server');
