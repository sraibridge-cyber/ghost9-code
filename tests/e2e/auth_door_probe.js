#!/usr/bin/env node
'use strict';

// =====================================================================
// BRIEF 017 — the door. Failing-first probe.
//
//   node tests/e2e/auth_door_probe.js
//
// Node stdlib and repo modules only. Scratch state and a scratch .ghost
// directory: the real data/ is never touched. Loopback only.
//
// Eight assertions (§3) and three negative controls:
//   1 no token, no answer on both doors
//   2 bad token, no answer on both doors
//   3 good token, the same body as before 017
//   4 one secret across two doors (the defect auth.js:12 caused)
//   5 a restart keeps the token; deleting the secret kills it and writes a new one
//   6 the token appears in no response body and no log file
//   7 the bind is 127.0.0.1 by default, stated in the log; GHOST_KERNEL_BIND exposes it
//   8 OPTIONS is credential-free and Authorization is allowed
//
// NC-A1 — two secrets: a token from another secret must fail.
// NC-A2 — the open door: with requireAuth removed, assertions 1 and 2 pass.
// NC-A3 — the leak scan must catch a body that contains the token.
// =====================================================================

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..', '..');
const FACE_PORT = 7766;
const KERNEL_PORT = 7767;

const results = [];
function check(name, fn) {
  try { results.push({ name, ok: true, detail: fn() }); }
  catch (e) { results.push({ name, ok: false, detail: String(e.message || e) }); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, e.name), d = path.join(to, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

function request(method, port, route, body, token, extra) {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? null : JSON.stringify(body);
    const headers = { ...(extra || {}) };
    if (payload) { headers['Content-Type'] = 'application/json'; headers['Content-Length'] = Buffer.byteLength(payload); }
    if (token) headers.Authorization = 'Bearer ' + token;
    const req = http.request({ hostname: '127.0.0.1', port, path: route, method, headers, agent: false }, res => {
      let text = '';
      res.setEncoding('utf8');
      res.on('data', c => { text += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(text); } catch {}
        resolve({ status: res.statusCode, body: json, text, headers: res.headers });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
// /health is new in 017. Any answer below 500 means the door is up, so this
// probe can also run against the pre-017 door and show that door's red.
async function waitForHealth(port, ms = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    for (const route of ['/health', '/state']) {
      try { const r = await request('GET', port, route); if (r.status < 500) return r; } catch {}
    }
    await sleep(150);
  }
  throw new Error('door on ' + port + ' did not answer');
}

function operatorToken(scratch) {
  return fs.readFileSync(path.join(scratch, 'data', '.ghost', 'operator.token'), 'utf8').trim();
}
function secretFile(scratch) {
  return path.join(scratch, 'data', '.ghost', 'token_secret');
}
function leakScan(text, token) {
  const hits = [];
  if (typeof text !== 'string') return hits;
  if (text.includes(token)) hits.push('body');
  try { if (text.includes(encodeURIComponent(token))) hits.push('encoded body'); } catch {}
  return hits;
}
function doorStatus(checkFn, headers) {
  try { return checkFn({ headers: headers || {} }) ? 200 : 401; } catch { return 401; }
}

async function main() {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ghost9-door-'));
  process.env.GHOST9_KEY_FILE = path.join(scratch, 'at_rest.key');
  copyDir(path.join(ROOT, 'src'), path.join(scratch, 'src'));
  copyDir(path.join(ROOT, 'config'), path.join(scratch, 'config'));
  // No classifier runs on this host. Advisory mode keeps the admitted path live,
  // exactly as tests/e2e/provenance_probe.js does; assertion 3 is about the door.
  { const cp = path.join(scratch, 'config', 'clf.json'); const cc = JSON.parse(fs.readFileSync(cp, 'utf8')); cc.mode = 'advisory'; fs.writeFileSync(cp, JSON.stringify(cc, null, 2)); }
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(scratch, 'node_modules'), 'dir');

  const env = { ...process.env, GHOST9_KEY_FILE: path.join(scratch, 'at_rest.key') };
  let face = null, kernel = null;
  const startFace = () => { face = spawn(process.execPath, [path.join(scratch, 'src', 'ghost_face.js')], { cwd: scratch, stdio: 'ignore', env }); };
  const startKernel = (extraEnv) => { kernel = spawn(process.execPath, [path.join(scratch, 'src', 'ghost_kernel.js')], { cwd: scratch, stdio: 'ignore', env: { ...env, ...(extraEnv || {}) } }); };
  const stop = (child) => { try { child && child.kill('SIGTERM'); } catch {} };
  const stopAll = () => { stop(face); stop(kernel); face = null; kernel = null; };

  try {
    startFace();
    startKernel();
    await waitForHealth(FACE_PORT);
    await waitForHealth(KERNEL_PORT);
    const TOKEN = fs.existsSync(path.join(scratch, 'data', '.ghost', 'operator.token')) ? operatorToken(scratch) : 'no-token-file';
    let secretMode = 'missing';
    try { secretMode = (fs.statSync(secretFile(scratch)).mode & 0o777).toString(8); } catch {}
    const BENIGN = 'The committee approved the new budget after a long discussion.';

    // 1 — no token, no answer
    await (async () => {
      const faceR = await request('POST', FACE_PORT, '/devour', { text: BENIGN });
      const kernR = await request('GET', KERNEL_PORT, '/verify');
      check('1 no token, no answer: both doors return 401 and no admitted field', () => {
        assert(faceR.status === 401, 'face returned ' + faceR.status + ': ' + faceR.text.slice(0, 120));
        assert(kernR.status === 401, 'kernel returned ' + kernR.status + ': ' + kernR.text.slice(0, 120));
        assert(faceR.body && faceR.body.admitted === undefined, 'the 401 body carries an admitted field');
        assert(JSON.stringify(faceR.body).includes('unauthorized'), 'the 401 body does not say unauthorized');
        return 'face 401, kernel 401, body ' + JSON.stringify(faceR.body);
      });
    })();

    // 2 — bad token, no answer
    await (async () => {
      const parts = TOKEN.split('.');
      const bad = parts.length === 2 ? parts[0] + '.' + parts[1].slice(0, -1) + (parts[1].slice(-1) === '0' ? '1' : '0') : 'x.y';
      const faceR = await request('POST', FACE_PORT, '/devour', { text: BENIGN }, bad);
      const kernR = await request('GET', KERNEL_PORT, '/verify', undefined, bad);
      check('2 bad token, no answer: a broken signature is rejected at both doors', () => {
        assert(faceR.status === 401, 'face accepted a broken signature: ' + faceR.status);
        assert(kernR.status === 401, 'kernel accepted a broken signature: ' + kernR.status);
        return 'face 401, kernel 401';
      });
    })();

    // 3 — good token, answer
    let admittedBody = null;
    await (async () => {
      const faceR = await request('POST', FACE_PORT, '/devour', { text: BENIGN }, TOKEN);
      const kernR = await request('GET', KERNEL_PORT, '/verify', undefined, TOKEN);
      admittedBody = faceR.body;
      check('3 good token, answer: the operator token returns the pre-017 body shape', () => {
        assert(faceR.status === 200, 'face returned ' + faceR.status + ': ' + faceR.text.slice(0, 200));
        assert(faceR.body.admitted === true, 'the benign sentence was not admitted');
        assert(typeof faceR.body.layer === 'number', 'layer is missing');
        assert(faceR.body.provenance && Array.isArray(faceR.body.provenance.stages), 'provenance is missing');
        assert(kernR.status === 200, 'kernel returned ' + kernR.status);
        return 'admitted, layer ' + faceR.body.layer + ', provenance ' + faceR.body.provenance.stages.map(s => s.gate).join(',');
      });
    })();

    // 4 — one secret across two doors
    await (async () => {
      const authPath = path.join(scratch, 'src', 'auth');
      delete require.cache[require.resolve(authPath)];
      const auth = require(authPath);
      const fresh = auth.generateEphemeralToken('probe');
      const faceR = await request('GET', FACE_PORT, '/state', undefined, fresh);
      const kernR = await request('GET', KERNEL_PORT, '/verify', undefined, fresh);
      check('4 one secret across two doors: one token verifies at the face and at the kernel', () => {
        assert(faceR.status === 200, 'a token from the shared secret failed at the face: ' + faceR.status);
        assert(kernR.status === 200, 'a token from the shared secret failed at the kernel: ' + kernR.status);
        return 'fresh probe token 200 at 7766 and 7767';
      });
    })();

    // 8 — CORS
    await (async () => {
      const o = await request('OPTIONS', FACE_PORT, '/devour', undefined, undefined, { Origin: 'http://localhost' });
      check('8 CORS: OPTIONS is credential-free and Authorization is allowed', () => {
        assert(o.status === 204, 'OPTIONS returned ' + o.status);
        const h = String(o.headers['access-control-allow-headers'] || '');
        assert(/authorization/i.test(h), 'Allow-Headers does not include Authorization: ' + JSON.stringify(h));
        return '204, Allow-Headers ' + JSON.stringify(h);
      });
    })();

    // A11 — the secret file's mode and the ignore rule
    check('A11 the secret is 0600 and git-ignored', () => {
      assert(secretMode === '600', 'data/.ghost/token_secret mode is ' + secretMode);
      let ignored = '';
      try { ignored = execFileSync('git', ['check-ignore', 'data/.ghost/token_secret'], { cwd: ROOT, encoding: 'utf8' }).trim(); } catch {}
      assert(ignored.includes('token_secret'), 'git does not ignore data/.ghost/token_secret: ' + JSON.stringify(ignored));
      return 'mode 600; ignored as ' + ignored;
    });

    // 6 — nothing leaks
    await (async () => {
      const bodies = [];
      bodies.push((await request('POST', FACE_PORT, '/devour', { text: BENIGN })).text);
      bodies.push((await request('GET', FACE_PORT, '/logs', undefined, TOKEN)).text);
      bodies.push((await request('GET', FACE_PORT, '/state', undefined, TOKEN)).text);
      bodies.push((await request('GET', FACE_PORT, '/quarantine', undefined, TOKEN)).text);
      bodies.push((await request('GET', KERNEL_PORT, '/recall', undefined, TOKEN)).text);
      const logs = [];
      for (const f of ['ghost_face.log', 'ghost_kernel.log']) {
        const p = path.join(scratch, 'data', f);
        if (fs.existsSync(p)) logs.push(fs.readFileSync(p, 'utf8'));
      }
      const gh = path.join(scratch, 'data', '.ghost');
      if (fs.existsSync(gh)) for (const f of fs.readdirSync(gh)) if (f.endsWith('.log')) logs.push(fs.readFileSync(path.join(gh, f), 'utf8'));
      check('6 nothing leaks: the token is in no response body and no log file', () => {
        const hits = [];
        for (const b of bodies) if (leakScan(b, TOKEN).length) hits.push('response body');
        for (const l of logs) if (leakScan(l, TOKEN).length) hits.push('log file');
        assert(hits.length === 0, 'the token appears in: ' + JSON.stringify(hits));
        return bodies.length + ' bodies and ' + logs.length + ' log file(s) scanned, 0 hits';
      });
      // NC-A3 — the scan must be able to fail
      check('NC-A3 the leak scan catches a body that contains the token', () => {
        const hits = leakScan(JSON.stringify({ leaked: TOKEN }), TOKEN);
        assert(hits.length > 0, 'the scan accepted a body that contains the token');
        return 'caught in ' + JSON.stringify(hits);
      });
    })();

    // 7 — the default bind is stated
    const kernelLog = () => fs.readFileSync(path.join(scratch, 'data', 'ghost_kernel.log'), 'utf8');
    check('7 the bind is stated: 127.0.0.1 by default', () => {
      const lines = kernelLog().trim().split('\n').filter(l => /listening on/.test(l));
      const last = lines[lines.length - 1] || '';
      assert(/http:\/\/127\.0\.0\.1:7767/.test(last), 'the last bind line is ' + JSON.stringify(last));
      return last.trim();
    });

    // 5 — restart keeps the token; deleting the secret kills it
    await (async () => {
      stop(face); face = null; await sleep(300);
      startFace();
      await waitForHealth(FACE_PORT);
      const afterRestart = await request('POST', FACE_PORT, '/devour', { text: BENIGN }, TOKEN);
      const keptPath = path.join(scratch, 'data', '.ghost', 'operator.token');
      const kept = fs.existsSync(keptPath) ? operatorToken(scratch) : 'no-token-file';
      check('5a a restart with the secret file keeps the token valid', () => {
        assert(afterRestart.status === 200, 'the token failed after restart: ' + afterRestart.status);
        assert(kept === TOKEN, 'the operator token changed on restart');
        return '200 after restart; token unchanged';
      });

      try { fs.unlinkSync(secretFile(scratch)); } catch {}
      stop(kernel); kernel = null; await sleep(300);
      startKernel();
      await waitForHealth(KERNEL_PORT);
      const old = await request('GET', KERNEL_PORT, '/verify', undefined, TOKEN);
      const NEW = fs.existsSync(path.join(scratch, 'data', '.ghost', 'operator.token')) ? operatorToken(scratch) : 'no-new-token';
      const fresh = await request('GET', KERNEL_PORT, '/verify', undefined, NEW);
      check('5b deleting the secret kills the old token and writes a new one', () => {
        assert(old.status === 401, 'the old token still verifies after the secret was deleted: ' + old.status);
        assert(NEW !== TOKEN, 'the token file still holds the old token');
        assert(fresh.status === 200, 'the new token does not verify: ' + fresh.status);
        return 'old 401, new token 200, token file rewritten';
      });
    })();

    // NC-A1 — the two-secret defect
    await (async () => {
      const other = execFileSync(process.execPath, ['-e',
        "const a=require(process.argv[1]);process.stdout.write(a.generateEphemeralToken('other'));",
        path.join(scratch, 'src', 'auth')],
        { cwd: scratch, encoding: 'utf8', env: { ...env, GHOST_TOKEN_SECRET: '11'.repeat(32) } }).trim();
      const rejected = await request('GET', FACE_PORT, '/state', undefined, other);
      const accepted = await request('GET', FACE_PORT, '/state', undefined, TOKEN);
      check('NC-A1 two secrets: a token from another secret is rejected; the shared one is accepted', () => {
        assert(rejected.status === 401, 'the face accepted a token from a different secret: ' + rejected.status);
        assert(accepted.status === 200, 'the face rejected its own secret: ' + accepted.status);
        return 'other-secret token 401, shared-secret token 200';
      });
    })();

    // NC-A2 — the open door
    await (async () => {
      const authPath = path.join(scratch, 'src', 'auth');
      delete require.cache[require.resolve(authPath)];
      const auth = require(authPath);
      const openDoor = () => ({ username: 'anyone' });
      const statusNoToken = doorStatus(auth.requireAuth, {});
      const statusBadToken = doorStatus(auth.requireAuth, { authorization: 'Bearer x.y' });
      const statusOpenNoToken = doorStatus(openDoor, {});
      const statusOpenBad = doorStatus(openDoor, { authorization: 'Bearer x.y' });
      check('NC-A2 the open door: with the check removed, assertions 1 and 2 would pass', () => {
        assert(statusNoToken === 401 && statusBadToken === 401, 'requireAuth did not reject: ' + statusNoToken + '/' + statusBadToken);
        assert(statusOpenNoToken === 200 && statusOpenBad === 200, 'the open-door control did not pass: ' + statusOpenNoToken + '/' + statusOpenBad);
        return 'requireAuth 401/401; open door 200/200 (so assertions 1 and 2 can fail)';
      });
    })();

    // 7b — exposure is a stated act
    await (async () => {
      stop(kernel); kernel = null; await sleep(300);
      startKernel({ GHOST_KERNEL_BIND: '0.0.0.0' });
      await waitForHealth(KERNEL_PORT);
      const lines = kernelLog().trim().split('\n').filter(l => /listening on/.test(l));
      const last = lines[lines.length - 1] || '';
      check('7b GHOST_KERNEL_BIND exposes the door, and the log states the bound address', () => {
        assert(/http:\/\/0\.0\.0\.0:7767/.test(last), 'the last bind line is ' + JSON.stringify(last));
        return last.trim();
      });
    })();
  } finally {
    stopAll();
    try { fs.rmSync(scratch, { recursive: true, force: true }); } catch {}
  }

  let passed = 0;
  for (const r of results) {
    if (r.ok) passed++;
    console.log((r.ok ? 'PASS' : 'FAIL') + '  ' + r.name);
    if (r.detail) console.log('      ' + String(r.detail).replace(/\n/g, '\n      '));
  }
  console.log('');
  console.log('probe: ' + passed + ' of ' + results.length);
  process.exit(passed === results.length ? 0 : 1);
}

main().catch(e => { console.error('probe error: ' + (e && e.stack || e)); process.exit(2); });
