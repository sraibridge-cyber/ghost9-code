// ================================================================
// GHOST AUTH v1.1 — SCRAM-SHA3-512 + Ephemeral Tokens
// SEAL: 2026-06-13 Tulsa · v1.1: 2026-12-13 (BRIEF 017)
//
// One secret, on disk, shared by both doors. Before v1.1 the secret was
// crypto.randomBytes(32) in every process, so a token issued by the face could
// not be verified at the kernel. It is now data/.ghost/token_secret: 32 random
// bytes, hex, mode 0600, created on first use. GHOST_TOKEN_SECRET overrides it.
// The limit is the same as at_rest.js: the file protects the data directory from
// other accounts, not from a compromised account.
// ================================================================
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const GHOST_DIR = path.join(DATA_DIR, '.ghost');
const AUTH_FILE = path.join(GHOST_DIR, 'auth.json');
const SECRET_FILE = path.join(GHOST_DIR, 'token_secret');
const OPERATOR_FILE = path.join(GHOST_DIR, 'operator.token');
const TOKEN_TTL = 3600;
const SCRAM_ITERATIONS = 4096;

let cachedSecret = null;

function ensureGhostDir() {
  if (!fs.existsSync(GHOST_DIR)) fs.mkdirSync(GHOST_DIR, { recursive: true, mode: 0o700 });
}

function ensureAuthDir() {
  ensureGhostDir();
}

// The secret both doors read. Returns a 64-hex string.
function ensureSecret() {
  if (process.env.GHOST_TOKEN_SECRET) return process.env.GHOST_TOKEN_SECRET;
  if (cachedSecret) return cachedSecret;
  ensureGhostDir();
  if (!fs.existsSync(SECRET_FILE)) {
    try {
      fs.writeFileSync(SECRET_FILE, crypto.randomBytes(32).toString('hex'), { mode: 0o600, flag: 'wx' });
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
    }
  }
  const secret = fs.readFileSync(SECRET_FILE, 'utf8').trim();
  if (!/^[0-9a-f]{64}$/.test(secret)) {
    throw new Error('data/.ghost/token_secret must be 64 hex characters (32 bytes)');
  }
  cachedSecret = secret;
  return secret;
}

function loadAuth() {
  ensureAuthDir();
  if (!fs.existsSync(AUTH_FILE)) return { users: {}, sessions: {} };
  try { return JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')); }
  catch { return { users: {}, sessions: {} }; }
}

function saveAuth(auth) {
  ensureAuthDir();
  const tmp = AUTH_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(auth, null, 2));
  fs.renameSync(tmp, AUTH_FILE);
}

function sha3_512(data) {
  return crypto.createHash('sha3-512').update(data).digest('hex');
}

function hmac(key, data) {
  return crypto.createHmac('sha3-512', key).update(data).digest('hex');
}

function generateNonce() {
  return crypto.randomBytes(32).toString('base64');
}

function saltAndHash(password, salt, iterations = SCRAM_ITERATIONS) {
  let hash = password + salt;
  for (let i = 0; i < iterations; i++) {
    hash = sha3_512(hash + salt + i.toString());
  }
  return hash;
}

function scramPhase1(username, clientNonce) {
  const auth = loadAuth();
  const user = auth.users[username];
  if (!user) {
    const fakeSalt = sha3_512(username + 'ghost');
    return {
      salt: fakeSalt,
      iterations: SCRAM_ITERATIONS,
      server_nonce: generateNonce(),
      challenge: sha3_512(fakeSalt + clientNonce + Date.now())
    };
  }
  const serverNonce = generateNonce();
  const challenge = sha3_512(user.salt + clientNonce + serverNonce);
  auth.sessions[clientNonce] = {
    username,
    serverNonce,
    challenge,
    created: Date.now(),
    used: false
  };
  saveAuth(auth);
  return {
    salt: user.salt,
    iterations: SCRAM_ITERATIONS,
    server_nonce: serverNonce,
    challenge
  };
}

function scramPhase2(username, clientNonce, clientProof) {
  const auth = loadAuth();
  const pending = auth.sessions[clientNonce];
  if (!pending || pending.used || Date.now() - pending.created > 60000) {
    return null;
  }
  const user = auth.users[username];
  if (!user || pending.username !== username) {
    return null;
  }
  const expectedProof = hmac(user.hash, pending.challenge);
  if (clientProof !== expectedProof) {
    return null;
  }
  pending.used = true;
  const token = generateEphemeralToken(username);
  const serverSignature = hmac(user.hash, clientProof);
  saveAuth(auth);
  return {
    server_signature: serverSignature,
    ephemeral_token: token
  };
}

function generateEphemeralToken(username) {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL;
  const payload = `${username}:${exp}`;
  const sig = hmac(ensureSecret(), payload);
  return `${Buffer.from(payload).toString('base64')}.${sig}`;
}

function verifyEphemeralToken(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  try {
    const payload = Buffer.from(parts[0], 'base64').toString('utf8');
    const [username, expStr] = payload.split(':');
    const exp = parseInt(expStr);
    if (!username || !Number.isFinite(exp) || Date.now() / 1000 > exp) return null;
    const expectedSig = hmac(ensureSecret(), payload);
    const got = Buffer.from(parts[1], 'hex');
    const want = Buffer.from(expectedSig, 'hex');
    if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return null;
    return { username, exp };
  } catch {
    return null;
  }
}

// The first token, for a kernel with no users. It is written to
// data/.ghost/operator.token, mode 0600, and never logged or returned in a
// response. If the file already holds a valid token it is kept, so a restart
// does not invalidate it.
function operatorToken() {
  ensureSecret();
  const auth = loadAuth();
  if (auth.users && Object.keys(auth.users).length > 0) return null;
  ensureGhostDir();
  if (fs.existsSync(OPERATOR_FILE)) {
    const existing = fs.readFileSync(OPERATOR_FILE, 'utf8').trim();
    if (existing && verifyEphemeralToken(existing)) return existing;
  }
  const token = generateEphemeralToken('operator');
  // Unique per write: two processes starting at once must not share one temp
  // path, or the first rename removes the second process's file (BRIEF 021).
  const tmp = `${OPERATOR_FILE}.${process.pid}.${crypto.randomBytes(8).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, token + '\n', { mode: 0o600 });
  fs.renameSync(tmp, OPERATOR_FILE);
  try { fs.chmodSync(OPERATOR_FILE, 0o600); } catch {}
  return token;
}

function createUser(username, password) {
  const auth = loadAuth();
  if (auth.users[username]) return false;
  const salt = generateNonce();
  const hash = saltAndHash(password, salt);
  auth.users[username] = {
    salt,
    hash,
    created: Date.now(),
    last_login: null
  };
  saveAuth(auth);
  return true;
}

function requireAuth(req) {
  const authHeader = req.headers['authorization'] || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/);
  if (!match) return null;
  return verifyEphemeralToken(match[1]);
}

function validateText(text) {
  const errors = [];
  if (!text || typeof text !== 'string') {
    return { valid: false, errors: ['text must be a non-empty string'] };
  }
  if (text.length > 10000) {
    errors.push('text exceeds 10000 character limit');
  }
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount > 2000) {
    errors.push('text exceeds 2000 word limit');
  }
  if (text.includes('\0')) {
    errors.push('text contains null bytes');
  }
  try {
    Buffer.from(text, 'utf8').toString('utf8');
  } catch {
    errors.push('text contains invalid UTF-8 sequences');
  }
  const sanitized = text
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/<<[^>]*>/g, '');
  if (errors.length > 0) {
    return { valid: false, errors, sanitized: null };
  }
  return { valid: true, errors: [], sanitized };
}

module.exports = {
  scramPhase1,
  scramPhase2,
  generateEphemeralToken,
  verifyEphemeralToken,
  requireAuth,
  createUser,
  validateText,
  ensureSecret,
  operatorToken,
  SECRET_FILE,
  OPERATOR_FILE,
  SCRAM_ITERATIONS,
  TOKEN_TTL
};
