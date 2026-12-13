'use strict';

// Every suite that speaks to a door reads the operator token from the data
// directory it started. No test embeds a token, and no test is exempt.

const fs = require('fs');
const path = require('path');

function tokenFile(dataDir) {
  return path.join(dataDir, 'data', '.ghost', 'operator.token');
}

function readToken(dataDir) {
  return fs.readFileSync(tokenFile(dataDir), 'utf8').trim();
}

function authHeaders(token, extra) {
  const h = { ...(extra || {}) };
  if (token) h.Authorization = 'Bearer ' + token;
  return h;
}

module.exports = { tokenFile, readToken, authHeaders };
