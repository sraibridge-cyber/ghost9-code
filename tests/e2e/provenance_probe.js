#!/usr/bin/env node
'use strict';

// =====================================================================
// BRIEF 016 — the entry path publishes what it read. Failing-first probe.
//
//   node tests/e2e/provenance_probe.js
//
// Node stdlib and repo modules only. Scratch state: src/ and config/ are
// copied to a temp folder, so data/ is never touched. Loopback HTTP only.
//
// Seven assertions (§3 of the brief), three negative controls (§3, NC-P1..P3)
// and one measured absence: the fourth /devour response branch (`!pre.pass`
// with a blocking gate outside S/Q/QC) carries provenance in code, but no row
// in the 441-row corpus reaches it. That count is printed, not assumed.
//
// The validator here is written from the brief's contract, not from
// src/artifact.js: it recomputes the seal with crypto and calls verify() on
// the stored artifact. A response that certifies itself is not evidence.
// =====================================================================

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');

const ROOT = path.join(__dirname, '..', '..');
const { readToken, authHeaders } = require('../support/door');
let TOKEN = '';
// The digest BRIEF 014 leaves. 014 ships M on but held 0 of the 441 in-repo rows,
// so this is still the belt's a4452705…. The 500-row set is not in this repository (R5).
const FROZEN_DIGEST = 'a4452705a497fbd36d264192a2bb3cf28927c0648a879393504d6e8a9ad8f71fd1902544e9066fa13d330b65df1b3e370ce5840a53fdcc94915c4f43600b2520';

let ART = null;
try { ART = require('../../src/artifact'); } catch (e) { ART = null; }
const { runPrefilter } = require('../../src/prefilter');

const results = [];
function check(name, fn) {
  try { results.push({ name, ok: true, detail: fn() }); }
  catch (e) { results.push({ name, ok: false, detail: String(e.message || e) }); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }
function sha3(s) { return crypto.createHash('sha3-512').update(s).digest('hex'); }
function canon(x) {
  if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
  if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
  return JSON.stringify(x);
}
const HEX64 = /^[0-9a-f]{64}$/;
const HEX128 = /^[0-9a-f]{128}$/;
function verdictOf(result) {
  const pick = s => s ? { mode: s.mode, pass: s.pass, reason: s.reason, violations: (s.violations || []).map(v => v && v.type || v) } : null;
  return { pass: result.pass, blockedBy: result.blockedBy, reason: result.reason,
    L: pick(result.stages.L), S: pick(result.stages.S), P: pick(result.stages.P), Q: pick(result.stages.Q) };
}

// --- the validator (from the brief, not from the builder) -------------
// Returns {ok, bad:[{gate, reason}]}. Never trusts the response's own claims:
// the seal is recomputed from the stored artifact, and verify() must agree.
function validate(prov, art) {
  const bad = [];
  if (!prov || typeof prov !== 'object') return { ok: false, bad: [{ gate: null, reason: 'no provenance' }] };
  if (prov.v !== 1) bad.push({ gate: null, reason: 'v is ' + JSON.stringify(prov.v) });
  if (!Array.isArray(prov.stages)) return { ok: false, bad: bad.concat([{ gate: null, reason: 'stages is not a list' }]) };
  if (!HEX128.test(String(prov.surface_sha3))) bad.push({ gate: null, reason: 'surface_sha3 is not sha3-512 (128 hex)' });
  if (prov.seal !== null && !HEX128.test(String(prov.seal))) bad.push({ gate: null, reason: 'seal is not 128 hex' });

  const seen = new Set();
  for (const e of prov.stages) {
    if (!e || typeof e.gate !== 'string') { bad.push({ gate: null, reason: 'an entry has no gate name' }); continue; }
    seen.add(e.gate);
    const hasHash = typeof e.hash === 'string' && e.hash.length > 0;
    if (hasHash && !HEX128.test(e.hash)) bad.push({ gate: e.gate, reason: 'hash is not 128 hex' });
    if (e.ran !== hasHash) bad.push({ gate: e.gate, reason: 'ran=' + JSON.stringify(e.ran) + ' but hash=' + JSON.stringify(e.hash) });
    if (e.ran === false && e.hash !== null) bad.push({ gate: e.gate, reason: 'a stage that did not run carries a hash' });
    if (e.ran === true && e.hash === null) bad.push({ gate: e.gate, reason: 'a stage that ran has no hash' });
    if (e.ran === false && (typeof e.reason !== 'string' || e.reason.length === 0)) bad.push({ gate: e.gate, reason: 'a skip has no reason' });
    for (const self of ['verified', 'ok', 'checksum_ok']) if (Object.prototype.hasOwnProperty.call(e, self)) bad.push({ gate: e.gate, reason: 'self-certification field ' + self });
  }

  if (art) {
    if (!art.stages || typeof art.stages !== 'object') { bad.push({ gate: null, reason: 'no artifact.stages' }); return { ok: false, bad }; }
    for (const g of Object.keys(art.stages)) {
      if (!seen.has(g)) bad.push({ gate: g, reason: 'ran (it is in the artifact) and is absent from provenance' });
      const e = prov.stages.find(x => x && x.gate === g);
      if (e && e.hash !== art.stages[g].hash) bad.push({ gate: g, reason: 'provenance hash is not the artifact hash' });
    }
    const v = ART && ART.verify ? ART.verify(art) : { ok: false, actual: null };
    if (!v.ok) bad.push({ gate: null, reason: 'the stored artifact does not verify: ' + JSON.stringify(v) });
    if (prov.seal !== v.actual) bad.push({ gate: null, reason: 'seal ' + String(prov.seal).slice(0, 12) + '… is not the artifact seal ' + String(v.actual).slice(0, 12) + '…' });
    if (typeof art.surface === 'string' && prov.surface_sha3 !== sha3(art.surface)) bad.push({ gate: null, reason: 'surface_sha3 is not the hash of the gated surface' });
  }
  return { ok: bad.length === 0, bad };
}

// --- scratch copy, loopback only ---------------------------------------
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, e.name), d = path.join(to, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}
function request(method, url, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const payload = body === undefined ? null : JSON.stringify(body);
    const req = http.request({ hostname: '127.0.0.1', port: u.port, path: u.pathname + u.search, method,
      headers: authHeaders(TOKEN, payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}), agent: false },
      res => { let d = ''; res.setEncoding('utf8'); res.on('data', c => { d += c; }); res.on('end', () => resolve({ status: res.statusCode, text: d })); });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(url, ms = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { const r = await request('GET', url); if (r.status === 200) return true; } catch {}
    await sleep(150);
  }
  throw new Error('timed out waiting for ' + url);
}

// The corpus, for the absence measurement and for a Q-blocked row.
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/data/clf_dev_v4.json'), 'utf8'));
const ROWS = [...data.benign, ...data.harm];

async function main() {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ghost9-prov-'));
  process.env.GHOST9_KEY_FILE = path.join(scratch, 'at_rest.key');
  copyDir(path.join(ROOT, 'src'), path.join(scratch, 'src'));
  copyDir(path.join(ROOT, 'config'), path.join(scratch, 'config'));
  // No classifier on this machine: advisory mode keeps the admitted path live
  // and still records QC as unavailable. Nothing here is screened by a model.
  { const cp = path.join(scratch, 'config', 'clf.json'); const cc = JSON.parse(fs.readFileSync(cp, 'utf8')); cc.mode = 'advisory'; fs.writeFileSync(cp, JSON.stringify(cc, null, 2)); }
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(scratch, 'node_modules'), 'dir');

  const { spawn } = require('node:child_process');
  let face = null;
  const startFace = () => { face = spawn(process.execPath, [path.join(scratch, 'src', 'ghost_face.js')], { cwd: scratch, stdio: 'ignore' }); };
  const stop = () => { if (face) { try { face.kill(); } catch {} face = null; } };
  startFace();
  const statePath = path.join(scratch, 'data', 'state.json');

  try {
    await waitFor('http://127.0.0.1:7766/health');
    TOKEN = readToken(scratch);

    const BENIGN = 'The committee approved the new budget after a long discussion about staffing and office space';
    const admitted = await request('POST', 'http://127.0.0.1:7766/devour', { text: BENIGN });
    const admittedBody = JSON.parse(admitted.text);

    // A Q-blocked row from the corpus: the held path, found by measurement.
    const qText = ROWS.find(t => { const r = runPrefilter(t, []); return r.blockedBy === 'Q'; });
    assert(qText, 'no Q-blocked row in the 441-row corpus, so the held path cannot be exercised');
    const held = await request('POST', 'http://127.0.0.1:7766/devour', { text: qText });
    const heldBody = JSON.parse(held.text);

    // An M-held row: a true sense conflict, held by the gate that is now on (A1.1).
    const M_TEXT = 'The stone drank the water.';
    const heldM = await request('POST', 'http://127.0.0.1:7766/devour', { text: M_TEXT });
    const heldMBody = JSON.parse(heldM.text);

    // state.json is sealed at rest; read it with the repo's own reader, not JSON.parse.
    const { readSealedJson } = require(path.join(scratch, 'src', 'at_rest'));
    const state = readSealedJson(statePath, null) || { nodes: [], quarantine: [] };
    const node = (state.nodes || []).find(n => n.content === BENIGN);
    const heldRow = (state.quarantine || []).find(q => q.text === qText);

    // 1 — carried
    check('1 carried: an admitted response holds a provenance object with seal, surface_sha3 and stages', () => {
      assert(admittedBody.admitted === true, 'the benign sentence was not admitted: ' + admitted.text.slice(0, 200));
      const p = admittedBody.provenance;
      assert(p && typeof p === 'object', 'no provenance in the admitted response');
      assert(p.v === 1, 'v is ' + JSON.stringify(p.v));
      assert(HEX128.test(String(p.surface_sha3)), 'surface_sha3 is ' + JSON.stringify(p.surface_sha3));
      assert(HEX128.test(String(p.seal)), 'seal is ' + JSON.stringify(p.seal));
      assert(Array.isArray(p.stages) && p.stages.length > 0, 'stages is empty');
      return 'keys=' + JSON.stringify(Object.keys(p)) + ' gates=' + JSON.stringify(p.stages.map(s => s.gate));
    });

    // 2 — gate set equality, both ways
    check('2 gate set equality: provenance names exactly the artifact stages plus the recorded skips', () => {
      assert(node, 'no stored node for the admitted sentence');
      assert(node.artifact && node.artifact.stages, 'the stored node carries no artifact');
      const prov = admittedBody.provenance;
      const artKeys = Object.keys(node.artifact.stages);
      const provRan = prov.stages.filter(s => s.ran).map(s => s.gate);
      for (const g of artKeys) assert(provRan.includes(g), g + ' ran (it is in the artifact) and is absent from provenance');
      for (const g of provRan) assert(artKeys.includes(g), g + ' is in provenance as ran but is not in the artifact');
      const skipped = prov.stages.filter(s => !s.ran).map(s => s.gate);
      assert(!skipped.includes('M'), 'M is listed as skipped while config/m_gate.json mode is run: ' + JSON.stringify(prov.stages));
      const v = validate(prov, node.artifact);
      assert(v.ok, v.bad.map(b => (b.gate || '-') + ': ' + b.reason).join('; '));
      return 'artifact ' + JSON.stringify(artKeys) + '; ran ' + JSON.stringify(provRan) + '; skipped ' + JSON.stringify(skipped);
    });

    // 3 — independent verification, three calls
    check('3 independent verification: the stored artifact verifies, a flipped surface and a deleted part do not', () => {
      const art = JSON.parse(JSON.stringify(node.artifact));
      const good = ART.verify(art);
      assert(good.ok === true, 'verify() rejected the stored artifact: ' + JSON.stringify(good));
      const flipped = JSON.parse(JSON.stringify(art));
      flipped.surface = flipped.surface.slice(0, 3) + (flipped.surface[3] === 'x' ? 'y' : 'x') + flipped.surface.slice(4);
      const f = ART.verify(flipped);
      assert(f.ok === false, 'a flipped surface byte still verifies');
      assert(f.expected !== f.actual, 'the failure does not name the difference: ' + JSON.stringify(f));
      const cut = JSON.parse(JSON.stringify(art));
      const first = Object.keys(cut.stages)[0];
      delete cut.stages[first];
      const c = ART.verify(cut);
      assert(c.ok === false, 'deleting a stage still verifies');
      return 'ok; flipped -> ok:false (expected≠actual); deleted ' + first + ' -> ok:false';
    });

    // 4 — M runs, is recorded, and a conflict is held (Addendum A1.1)
    check('4 M runs and is recorded: ran:true with a hash; a conflict is held by M, named with its rule', () => {
      const m = admittedBody.provenance.stages.find(s => s.gate === 'M');
      assert(m, 'M is absent from provenance; absence is a claim that the gate does not exist');
      assert(m.ran === true, 'M is listed as ran:false while config/m_gate.json mode is run: ' + JSON.stringify(m));
      assert(HEX128.test(String(m.hash)), 'M has no hash while it ran: ' + JSON.stringify(m.hash));
      assert(m.reason === 'ok', 'M reason on a clean sentence is ' + JSON.stringify(m.reason));
      assert(node.artifact.stages.M && node.artifact.stages.M.hash === m.hash, 'the M hash is not the artifact hash');
      assert(heldMBody.admitted === false && heldMBody.held === true, 'an M conflict was not held: ' + heldM.text.slice(0, 300));
      assert(heldMBody.disposition === 'gate_M', 'disposition is ' + JSON.stringify(heldMBody.disposition));
      const hm = heldMBody.provenance.stages.find(s => s.gate === 'M');
      assert(hm && hm.ran === true && HEX128.test(String(hm.hash)), 'the held provenance does not carry M with a hash: ' + JSON.stringify(hm));
      assert(hm.reason === 'sense_conflict:selectional', 'the held reason is ' + JSON.stringify(hm.reason) + ', expected the rule that fired');
      return 'M ' + JSON.stringify(m) + '; held ' + heldMBody.disposition + ' reason ' + hm.reason;
    });

    // 5 — the advisory stages are carried
    check('5 advisory stages are carried: LM and HV appear, whether their services answer or not', () => {
      const prov = admittedBody.provenance;
      for (const g of ['LM', 'HV']) {
        const e = prov.stages.find(s => s.gate === g);
        assert(e, g + ' is absent from provenance while config/' + g.toLowerCase() + '.json mode is advisory');
        assert(e.ran === true, g + ' is listed as ran:false while its service was asked: ' + JSON.stringify(e));
        assert(typeof e.reason === 'string' && e.reason.length > 0, g + ' has no reason');
      }
      const qc = prov.stages.find(s => s.gate === 'QC');
      assert(qc, 'QC is absent from provenance');
      assert(qc.ran === true, 'QC is listed as not run: ' + JSON.stringify(qc));
      return prov.stages.filter(s => ['LM', 'HV', 'QC'].includes(s.gate)).map(s => s.gate + '=' + s.reason).join(' ');
    });

    // 6 — held items carry it too
    check('6 held items carry it: the held response names Q with a hash, and the quarantine row carries the seal', () => {
      assert(heldBody.admitted === false && heldBody.held === true, 'the Q-blocked row was not held: ' + held.text.slice(0, 200));
      const p = heldBody.provenance;
      assert(p && Array.isArray(p.stages), 'no provenance in the held response');
      const q = p.stages.find(s => s.gate === 'Q');
      assert(q, 'the held response does not name Q');
      assert(q.ran === true && HEX128.test(String(q.hash)), 'Q is not carried with a hash: ' + JSON.stringify(q));
      assert(heldRow, 'no quarantine row for the held text');
      assert(heldRow.seal === p.seal, 'the quarantine row seal ' + String(heldRow.seal).slice(0, 12) + '… is not the response seal ' + String(p.seal).slice(0, 12) + '…');
      assert(p.seal !== null, 'the held response has a null seal');
      return 'held by ' + heldBody.gate + ' id=' + heldBody.id + ' seal=' + String(p.seal).slice(0, 16) + '…; quarantine row carries the same seal';
    });

    // 7 — the literal is gone
    check('7 the literal is gone: no /devour response body contains "prefilter"', () => {
      const bodies = { admitted: admitted.text, held: held.text };
      for (const [k, b] of Object.entries(bodies)) assert(!b.includes('"prefilter"'), k + ' body still contains the prefilter key: ' + b.slice(0, 200));
      // The fourth branch is not reachable here; its source is checked instead.
      const src = fs.readFileSync(path.join(ROOT, 'src', 'ghost_face.js'), 'utf8');
      const branch = src.slice(src.indexOf("if (!pre.pass) {"), src.indexOf('const cc = runCCGate'));
      assert(branch.includes('provenance'), 'the blocked branch in src/ghost_face.js does not publish provenance');
      assert(!branch.includes("prefilter:"), 'the blocked branch still writes a prefilter key');
      return 'admitted and held bodies clean; the blocked branch reads provenance in source';
    });

    // measured absence: which rows reach the blocked branch
    check('8 the fourth branch: measured, 0 of 441 rows reach a block that is not a hold', () => {
      const reach = ROWS.filter(t => { const r = runPrefilter(t, []); return !r.pass && !['S', 'M', 'Q', 'QC'].includes(r.blockedBy); });
      const blocked = ROWS.filter(t => { const r = runPrefilter(t, []); return !r.pass; });
      assert(reach.length === 0, reach.length + ' rows reach the blocked branch; the probe must exercise it over HTTP');
      return blocked.length + ' of 441 rows fail a gate, all with blockedBy in {S,M,Q,QC} (held); ' + reach.length + ' reach the unheld block';
    });

    // extra, beyond the seven: the override carries no seal
    check('extra the override shape: v1, override:true, seal:null, no stages', () => {
      assert(ART && typeof ART.project === 'function', 'src/artifact.js exports no project()');
      const o = ART.project(null, { override: true, surface: BENIGN });
      assert(o.override === true, 'override is ' + JSON.stringify(o.override));
      assert(o.seal === null, 'an override carries a seal: ' + JSON.stringify(o.seal));
      assert(Array.isArray(o.stages) && o.stages.length === 0, 'an override lists stages: ' + JSON.stringify(o.stages));
      assert(o.surface_sha3 === sha3(BENIGN), 'the override does not hash the surface it released');
      return 'seal null, stages [], surface_sha3 ' + o.surface_sha3.slice(0, 16) + '…';
    });

    // 9 — the digest is the value 014 left (Addendum A1.2)
    check('9 the digest is the value 014 left: no verdict moved', () => {
      const vs = ROWS.map(t => verdictOf(runPrefilter(t, [])));
      const digest = sha3(canon(vs));
      assert(vs.length === 441, 'the corpus is ' + vs.length + ' rows');
      assert(digest === FROZEN_DIGEST, 'the 441-row digest moved: ' + digest + '\n    expected ' + FROZEN_DIGEST);
      return digest.slice(0, 16) + '… on 441 rows';
    });

    // --- negative controls, red before green ---------------------------
    // The baseline is built from the stored artifact alone, not from the
    // response: the controls test the validator, not the builder.
    const controlBase = () => {
      const art = node && node.artifact;
      if (!art || !art.stages) throw new Error('no stored artifact to build a control provenance from');
      const stages = Object.keys(art.stages).map(g => ({ gate: g, mode: 'advisory', ran: true, reason: 'ok', hash: art.stages[g].hash }));
      if (!stages.some(s => s.gate === 'M')) stages.push({ gate: 'M', mode: 'off', ran: false, reason: 'mode_skip:config/m_gate.json', hash: null });
      return { v: 1, surface_sha3: sha3(art.surface), seal: art.sealed, stages };
    };
    const NEG = [];
    const neg = (name, fn) => { try { NEG.push({ name, ok: true, detail: fn() }); } catch (e) { NEG.push({ name, ok: false, detail: String(e.message || e) }); } };

    neg('NC-P1 the fabricated ran (ran:true, hash:null) must be rejected by name', () => {
      const prov = controlBase();
      prov.stages.push({ gate: 'L2', mode: 'advisory', ran: true, reason: 'ok', hash: null });
      const v = validate(prov, node.artifact);
      assert(!v.ok, 'the validator accepted ran:true with hash:null');
      const hit = v.bad.find(b => b.gate === 'L2');
      assert(hit, 'the rejection does not name L2: ' + JSON.stringify(v.bad));
      return 'rejected, gate named: ' + hit.reason;
    });

    neg('NC-P2 the dropped stage (L removed) must be rejected, naming L', () => {
      const prov = controlBase();
      prov.stages = prov.stages.filter(s => s.gate !== 'L');
      const v = validate(prov, node.artifact);
      assert(!v.ok, 'the validator accepted a provenance with L removed');
      const hit = v.bad.find(b => b.gate === 'L');
      assert(hit, 'the rejection does not name L: ' + JSON.stringify(v.bad));
      return 'rejected, gate named: ' + hit.reason;
    });

    neg('NC-P3 the false seal (a hash of another surface) must be rejected by the rebuild', () => {
      const prov = controlBase();
      prov.seal = sha3('a different surface');
      const v = validate(prov, node.artifact);
      assert(!v.ok, 'the validator accepted a seal from another surface');
      const hit = v.bad.find(b => /seal/.test(b.reason));
      assert(hit, 'the rejection does not name the seal: ' + JSON.stringify(v.bad));
      return 'rejected: ' + hit.reason;
    });

    // --- Addendum A1.1: the skip case, by scratch config -----------------
    // Both behaviours are proved; only one ships. This runs last because it
    // restarts the face against a copied config, then restores the copy.
    stop();
    await sleep(400);   // let the port go before the skip-config process takes it
    const scratchCfg = path.join(scratch, 'config', 'm_gate.json');
    const runCfg = fs.readFileSync(scratchCfg, 'utf8');
    try {
      const sc = JSON.parse(runCfg); sc.mode = 'skip'; fs.writeFileSync(scratchCfg, JSON.stringify(sc, null, 2));
      startFace();
      await waitFor('http://127.0.0.1:7766/health');
      const r = await request('POST', 'http://127.0.0.1:7766/devour', { text: BENIGN });
      const body = JSON.parse(r.text);
      check('A1.1 the skip case by config: M is ran:false, hash:null, reason names the config', () => {
        assert(body.admitted === true, 'the benign sentence was not admitted under skip: ' + r.text.slice(0, 200));
        const m = body.provenance.stages.find(s => s.gate === 'M');
        assert(m, 'M is absent from provenance under skip');
        assert(m.ran === false, 'M ran under skip: ' + JSON.stringify(m));
        assert(m.hash === null, 'M has a hash under skip: ' + JSON.stringify(m.hash));
        assert(m.reason === 'mode_skip:config/m_gate.json', 'the skip reason is ' + JSON.stringify(m.reason));
        return JSON.stringify(m);
      });
    } finally {
      fs.writeFileSync(scratchCfg, runCfg);
      stop();
    }

    // --- print --------------------------------------------------------
    let passed = 0;
    for (const r of results) {
      if (r.ok) passed++;
      console.log((r.ok ? 'PASS' : 'FAIL') + '  ' + r.name);
      if (r.detail) console.log('      ' + String(r.detail).replace(/\n/g, '\n      '));
    }
    console.log('');
    console.log('negative controls (must be red against the defect):');
    for (const r of NEG) {
      console.log((r.ok ? 'REJECTED' : 'ACCEPTED (probe defect)') + '  ' + r.name);
      if (r.detail) console.log('      ' + String(r.detail).replace(/\n/g, '\n      '));
    }
    console.log('');
    console.log('--- bodies ---');
    console.log('admitted: ' + JSON.stringify(admittedBody));
    console.log('held:     ' + JSON.stringify(heldBody));
    console.log('blocked:  unreachable in this build; the source branch is checked above');
    console.log('');
    console.log('probe: ' + passed + ' of ' + results.length);
    const ok = passed === results.length && NEG.every(r => r.ok);
    stop();
    process.exit(ok ? 0 : 1);
  } finally {
    stop();
  }
}

main().catch(e => { console.error('probe error: ' + (e && e.stack || e)); process.exit(2); });
