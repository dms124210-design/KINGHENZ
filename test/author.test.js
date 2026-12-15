'use strict';
const assert = require('node:assert/strict');
const author = require('../author');

assert.deepEqual(author.validateRegistration({
  name: 'King Henz', username: 'king_henz', email: 'KING@example.com', password: 'correct horse battery'
}), {
  ok: true, name: 'King Henz', username: 'king_henz', email: 'king@example.com', password: 'correct horse battery'
});
assert.equal(author.validateRegistration({ name: 'A', username: 'ab', email: 'bad', password: 'short' }).ok, false);
assert.equal(author.validateRegistration({ name: 'King Henz', username: 'taken-name', email: 'a@b.com', password: '12345678' }).ok, false);
assert.equal(author.normalizeUsername('@King_Henz'), 'King_Henz');
console.log('author.js validation tests passed');
