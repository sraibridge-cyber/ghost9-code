// BRIEF 021 probe — two processes that start at once on a fresh data directory
// both get an operator token.
//
// Modes:
//   node tests/e2e/operator_token_race_probe.js [--inject N]     default N=3
//   node tests/e2e/operator_token_race_probe.js --control N      default N=5
//   node tests/e2e/operator_token_race_probe.js --concurrent N   default N=5 (30 children per trial)
//   node tests/e2e/operator_token_race_probe.js --checks         restart keeps token, mode 0600
//
// The injection is a preload that wraps fs.renameSync: when the destination
// ends with 'operator.token', it busy-waits 80 ms before the real rename.
// It is written to a temp file outside the repository so the probe stays one file.
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const SRC = path.join(ROOT, 'src');
const CONFIG = path.join(ROOT, 'config');
const NODE_MODULES = path.join(ROOT, 'node_modules');

const INJECTION_SOURCE = `'use strict';
// BRIEF 021 injection: wrap fs.renameSync.
// When the destination ends with 'operator.token', busy-wait 80 ms, then rename.
const fs = require('fs');
const realRenameSync = fs.renameSync;
fs.renameSync = function (from, to) {
  if (String(to).endsWith('operator.token')) {
    const end = Date.now() + 80;
    while (Date.now() < end) {}
  }
  return realRenameSync.call(fs, from, to);
};
`;

const INJECTION_DESCRIPTION =
  "preload wraps fs.renameSync: when the destination ends with 'operator.token', busy-wait 80 ms, then call the real rename";

const CALL_ONE = `const a = require(process.argv[1]);
try {
  const t = a.operatorToken();
  if (typeof t !== 'string' || !t) { process.stdout.write('FAIL no token\\n'); process.exit(1); }
  process.stdout.write('ok len=' + t.length + '\\n');
} catch (e) {
  process.stdout.write('FAIL ' + (e.code || e.name) + ' ' + String(e.message).split('\\n')[0] + '\\n');
  process.exit(1);
}`;

const CALL_HASH = `const crypto = require('crypto');
const a = require(process.argv[1]);
try {
  const t = a.operatorToken();
  if (typeof t !== 'string' || !t) { process.stdout.write(JSON.stringify({ ok: false })); process.exit(1); }
  const sha = crypto.createHash('sha3-512').update(t).digest('hex');
  process.stdout.write(JSON.stringify({ ok: true, len: t.length, sha }));
} catch (e) {
  process.stdout.write(JSON.stringify({ ok: false, code: e.code || e.name, message: String(e.message).split('\\n')[0] }));
  process.exit(1);
}`;

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dst);
    else fs.copyFileSync(src, dst);
  }
}

function makeScratch() {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ghost9-oprace-'));
  copyDir(SRC, path.join(scratch, 'src'));
  copyDir(CONFIG, path.join(scratch, 'config'));
  fs.mkdirSync(path.join(scratch, 'data'), { recursive: true });
  if (fs.existsSync(NODE_MODULES)) {
    fs.symlinkSync(NODE_MODULES, path.join(scratch, 'node_modules'), 'dir');
  }
  return scratch;
}

function runChild(authPath, script, preloadPath) {
  return new Promise(resolve => {
    const env = Object.assign({}, process.env);
    delete env.GHOST_TOKEN_SECRET;
    if (preloadPath) {
      env.NODE_OPTIONS = (env.NODE_OPTIONS ? env.NODE_OPTIONS + ' ' : '') + '--require ' + preloadPath;
    }
    const child = spawn(process.execPath, ['-e', script, authPath], {
      cwd: path.dirname(path.dirname(authPath)),
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    let err = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { err += d; });
    child.on('close', (code, signal) => {
      resolve({ code, signal, out: out.trim(), err: err.trim() });
    });
  });
}

function msg(r) {
  if (r.out && r.err) return (r.out + ' | ' + r.err).replace(/\s+/g, ' ');
  return (r.out || r.err || '(no output)').replace(/\s+/g, ' ');
}

async function raceTrial(preloadPath) {
  const scratch = makeScratch();
  try {
    const authPath = path.join(scratch, 'src', 'auth.js');
    const [a, b] = await Promise.all([
      runChild(authPath, CALL_ONE, preloadPath),
      runChild(authPath, CALL_ONE, preloadPath),
    ]);
    return { scratch, a, b };
  } catch (e) {
    try { fs.rmSync(scratch, { recursive: true, force: true }); } catch {}
    throw e;
  }
}

async function runRace(trials, inject, preloadPath) {
  console.log(`mode: ${inject ? 'injected race' : 'negative control (no injection)'}`);
  console.log(`injection: ${inject ? INJECTION_DESCRIPTION : 'none'}`);
  if (inject) {
    console.log('injection source (verbatim):');
    for (const line of INJECTION_SOURCE.split('\n')) console.log('    ' + line);
  }
  console.log('condition: fresh scratch copy of src/ + config/, empty data/, two separate processes, one operatorToken() call each');
  console.log('');
  console.log('trial  A exit  A message                                                 B exit  B message');
  let passed = 0;
  for (let i = 1; i <= trials; i++) {
    const { scratch, a, b } = await raceTrial(inject ? preloadPath : null);
    try { fs.rmSync(scratch, { recursive: true, force: true }); } catch {}
    const ok = a.code === 0 && b.code === 0;
    if (ok) passed++;
    console.log(`${String(i).padStart(5)}  ${String(a.code).padStart(6)}  ${msg(a).padEnd(57)}  ${String(b.code).padStart(6)}  ${msg(b)}`);
  }
  console.log('');
  console.log(`${passed} of ${trials} trials passed (both processes exit 0)`);
  return passed === trials;
}

async function runConcurrent(trials, preloadPath) {
  const N = 30;
  console.log('mode: 30 concurrent operatorToken() calls per fresh copy');
  console.log('condition: 30 separate processes, one operatorToken() call each, started together against one fresh scratch copy per trial');
  console.log('');
  let passed = 0;
  for (let i = 1; i <= trials; i++) {
    const scratch = makeScratch();
    try {
      const authPath = path.join(scratch, 'src', 'auth.js');
      const results = await Promise.all(Array.from({ length: N }, () => runChild(authPath, CALL_ONE, preloadPath)));
      const failed = results.filter(r => r.code !== 0);
      const tokenPath = path.join(scratch, 'data', '.ghost', 'operator.token');
      let fileOk = false;
      let fileLen = 0;
      if (fs.existsSync(tokenPath)) {
        const content = fs.readFileSync(tokenPath, 'utf8').trim();
        fileLen = content.length;
        fileOk = fileLen > 0;
      }
      const ok = failed.length === 0 && fileOk;
      if (ok) passed++;
      console.log(`trial ${i}: spawned ${N}, failed ${failed.length}, token file ${fileOk ? 'ok len=' + fileLen : 'missing/empty'}` +
        (failed.length ? ' | first failure: ' + msg(failed[0]) : ''));
    } finally {
      try { fs.rmSync(scratch, { recursive: true, force: true }); } catch {}
    }
  }
  console.log('');
  console.log(`${passed} of ${trials} trials passed (30 of 30 exit 0, token file present)`);
  return passed === trials;
}

async function runChecks() {
  console.log('mode: restart keeps the token, and operator.token mode is 0600');
  const scratch = makeScratch();
  try {
    const authPath = path.join(scratch, 'src', 'auth.js');
    const tokenPath = path.join(scratch, 'data', '.ghost', 'operator.token');

    const first = await runChild(authPath, CALL_HASH, null);
    const firstJson = JSON.parse(first.out);
    const fileToken = fs.readFileSync(tokenPath, 'utf8').trim();
    const fileSha = crypto.createHash('sha3-512').update(fileToken).digest('hex');
    const mode = fs.statSync(tokenPath).mode & 0o777;

    const second = await runChild(authPath, CALL_HASH, null);
    const secondJson = JSON.parse(second.out);

    const firstSame = firstJson.ok && firstJson.sha === fileSha;
    const restartSame = secondJson.ok && secondJson.sha === fileSha;
    const modeOk = mode === 0o600;

    console.log(`first process exit=${first.code} ok=${firstJson.ok} len=${firstJson.len} sha=${String(firstJson.sha).slice(0, 16)}… file_matches=${firstSame}`);
    console.log(`second process (restart) exit=${second.code} ok=${secondJson.ok} len=${secondJson.len} sha=${String(secondJson.sha).slice(0, 16)}… same_task_as_first=${restartSame}`);
    console.log(`operator.token mode=${mode.toString(8).padStart(4, '0')} expected=0600 match=${modeOk}`);
    return firstSame && restartSame && modeOk;
  } finally {
    try { fs.rmSync(scratch, { recursive: true, force: true }); } catch {}
  }
}

(async () => {
  const args = process.argv.slice(2);
  if (args.length > 1 && !/^\d+$/.test(args[1])) {
    console.error('usage: node tests/e2e/operator_token_race_probe.js [--inject N | --control N | --concurrent N | --checks]');
    process.exit(2);
  }
  const n = args.length > 1 ? parseInt(args[1], 10) : null;
  const mode = args[0] || '--inject';

  let preloadPath = null;
  if (mode !== '--control' && mode !== '--checks') {
    preloadPath = path.join(os.tmpdir(), `ghost9-rename-stall-${process.pid}.js`);
    fs.writeFileSync(preloadPath, INJECTION_SOURCE, { mode: 0o600 });
  }

  let ok = false;
  try {
    if (mode === '--inject') ok = await runRace(n || 3, true, preloadPath);
    else if (mode === '--control') ok = await runRace(n || 5, false, null);
    else if (mode === '--concurrent') ok = await runConcurrent(n || 5, null);
    else if (mode === '--checks') ok = await runChecks();
    else {
      console.error('usage: node tests/e2e/operator_token_race_probe.js [--inject N | --control N | --concurrent N | --checks]');
      process.exit(2);
    }
  } finally {
    if (preloadPath) { try { fs.unlinkSync(preloadPath); } catch {} }
  }
  process.exit(ok ? 0 : 1);
})().catch(e => {
  console.error('probe error: ' + (e && e.stack || e));
  process.exit(1);
});
