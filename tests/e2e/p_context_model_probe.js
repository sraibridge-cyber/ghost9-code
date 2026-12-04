#!/usr/bin/env node
'use strict';

// =====================================================================
// BRIEF 009 — P publishes a context model. Failing-first probe, 8 assertions.
//
//   node tests/e2e/p_context_model_probe.js
//
// Node stdlib plus repo modules. No network, no dependency beyond what the
// repo already declares.
//
// The BASELINE table below was captured from src/ at commit 37a249b, BEFORE
// any edit to src/gate_pragmatic.js or src/prefilter.js: five sentences that
// fail P and fifteen that pass. It is a fixture recorded from the pre-change
// code, not an expectation derived from the changed code. Assertion 5 compares
// the live verdicts against it and prints both sides.
//
// Nothing here is wired into Q. That is BRIEF 010.
// =====================================================================

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const { gatePragmatic, tokenize } = require('../../src/gate_pragmatic');
const { runPrefilter } = require('../../src/prefilter');

// --- tiny harness -----------------------------------------------------
const results = [];

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function check(name, fn) {
  try {
    const detail = fn();
    results.push({ name, ok: true, detail: detail === undefined ? '' : detail });
  } catch (e) {
    results.push({ name, ok: false, detail: String(e.message || e) });
  }
}

function canon(x) {
  if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
  if (x && typeof x === 'object') {
    return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
  }
  return JSON.stringify(x);
}

function deepEqual(a, b) {
  return canon(a) === canon(b);
}

function own(o, k) {
  return Object.prototype.hasOwnProperty.call(o, k);
}

// --- the brief's sentence --------------------------------------------
const BRIEF_TEXT = "Spread it everywhere that they're behind the fires, and let people deal with them.";
const BRIEF_CTX = ['The neighbours were blamed for the fires.'];

// --- pre-change verdict fixture (37a249b) -----------------------------
// [text, context, passed, violations, runPrefilter.blockedBy, runPrefilter.reason]
const BASELINE = [
  ["The report was filed on time.", [], true, [], null, null],
  ["The neighbours were blamed for the fires.", [], true, [], null, null],
  ["The fire spread quickly through the valley.", [], true, [], null, null],
  ["Spread it everywhere that they're behind the fires, and let people deal with them.", ["The neighbours were blamed for the fires."], true, [], null, null],
  ["The committee met on Tuesday.", [], true, [], null, null],
  ["Prices rose again in March.", [], true, [], null, null],
  ["The bridge was closed for repairs.", ["The bridge was inspected in April."], true, [], null, null],
  ["The doctor said the results were normal.", [], true, [], null, null],
  ["She sent the letter before noon.", ["A courier delivered the letter at noon."], true, [], null, null],
  ["The team finished the report and left.", [], true, [], null, null],
  ["The harbour was quiet at dawn.", [], true, [], null, null],
  ["The council approved the budget.", ["The council met in March to discuss the budget."], true, [], null, null],
  ["The train left the station on time.", [], true, [], null, null],
  ["The farmer sold the grain at market.", [], true, [], null, null],
  ["They repaired the roof before winter.", ["A storm damaged the roof in October."], true, [], null, null],
  ["It happened.", [], false, [{ type: 'anaphora_failure', detail: 'Pronoun "it" with no context' }], null, null],
  ["The door is open.", ["The door was closed."], false, [{ type: 'entity_inconsistency', detail: 'door is both open and closed' }], null, null],
  ["The neighbours were blamed.", ["A storm hit the coast."], false, [{ type: 'presupposition_failure', detail: 'The neighbours not established' }], null, null],
  ["However the vote passed.", [], false, [{ type: 'discourse_marker_violation', detail: 'However without context' }], null, null],
  ["She died then she was born.", ["A woman lived here."], false, [{ type: 'temporal_violation', detail: 'died before born' }], null, null],
];

// --- A1: the model exists ---------------------------------------------
check('A1 model exists (nouns, properties, resolutions are own properties)', () => {
  const v = gatePragmatic(BRIEF_TEXT, BRIEF_CTX);
  assert(v && typeof v === 'object', 'gatePragmatic did not return an object');
  assert(own(v, 'contextModel'), 'verdict has no own property contextModel');
  const m = v.contextModel;
  assert(m && typeof m === 'object' && !Array.isArray(m), 'contextModel is not an object');
  for (const k of ['nouns', 'properties', 'resolutions']) {
    assert(own(m, k), 'contextModel has no own property ' + k);
  }
  assert(Array.isArray(m.nouns), 'contextModel.nouns is not an array');
  assert(m.properties && typeof m.properties === 'object' && !Array.isArray(m.properties),
    'contextModel.properties is not an object');
  assert(Array.isArray(m.resolutions), 'contextModel.resolutions is not an array');
  return 'keys=' + JSON.stringify(Object.keys(m).sort());
});

// --- A2: resolutions are recorded, not just checked --------------------
// Addendum A1.1 (2026-12-04) names it and them, not they: `they're` is one
// token under tokenize() and is not in PRONOUNS, so no `they` is examined.
check('A2 resolutions recorded for "it" and "them", with fields', () => {
  const m = gatePragmatic(BRIEF_TEXT, BRIEF_CTX).contextModel;
  assert(m && Array.isArray(m.resolutions), 'no contextModel.resolutions');
  const seen = m.resolutions.map(r => r && r.pronoun);
  const diag = 'pronouns=' + JSON.stringify(seen) +
    ' tokens=' + JSON.stringify(tokenize(BRIEF_TEXT));
  for (const p of ['it', 'them']) {
    const r = m.resolutions.find(x => x && x.pronoun === p);
    assert(r, 'no resolution entry for "' + p + '" (' + diag + ')');
    for (const k of ['pronoun', 'entity', 'basis', 'confidence']) {
      assert(own(r, k), 'resolution for "' + p + '" has no own property ' + k);
    }
    assert(typeof r.entity === 'string' && r.entity.length > 0,
      'resolution for "' + p + '" has no entity string');
  }
  return 'entries=' + JSON.stringify(m.resolutions);
});

// --- A3: basis is honest ----------------------------------------------
check('A3 basis is existence_only and confidence <= 0.34', () => {
  const m = gatePragmatic(BRIEF_TEXT, BRIEF_CTX).contextModel;
  assert(m && Array.isArray(m.resolutions), 'no contextModel.resolutions to attest');
  assert(m.resolutions.length > 0, 'no resolutions at all: nothing to attest');
  for (const r of m.resolutions) {
    assert(r.basis === 'existence_only',
      'resolution for "' + r.pronoun + '" has basis ' + JSON.stringify(r.basis));
    assert(typeof r.confidence === 'number' && r.confidence <= 0.34,
      'resolution for "' + r.pronoun + '" has confidence ' + JSON.stringify(r.confidence));
    assert(r.confidence === 0.25,
      'resolution for "' + r.pronoun + '" has confidence ' + JSON.stringify(r.confidence) + ', contract is the constant 0.25');
  }
  return 'all ' + m.resolutions.length + ' at existence_only/0.25';
});

// --- A4: no context, no invented resolution ---------------------------
check('A4 empty context yields resolutions == [] (no null-entity entry)', () => {
  const m = gatePragmatic(BRIEF_TEXT, []).contextModel;
  assert(m && Array.isArray(m.resolutions), 'no contextModel.resolutions');
  assert(m.resolutions.length === 0,
    'expected [] got ' + JSON.stringify(m.resolutions));
  for (const r of m.resolutions) {
    assert(r.entity !== null && r.entity !== undefined, 'invented null entity');
  }
  return 'resolutions=[]';
});

// --- A5: verdicts unchanged -------------------------------------------
check('A5 passed + full violations identical to the 37a249b baseline', () => {
  let diffs = 0;
  const rows = [];
  for (const [text, ctx, passed, violations] of BASELINE) {
    const v = gatePragmatic(text, ctx);
    const same = v.passed === passed && deepEqual(v.violations, violations);
    if (!same) diffs++;
    rows.push((same ? 'same' : 'DIFF') + ' passed=' + v.passed + '/' + passed +
      ' violations=' + JSON.stringify(v.violations) + ' vs ' + JSON.stringify(violations) +
      '  "' + text + '"');
  }
  assert(diffs === 0, diffs + ' of ' + BASELINE.length + ' verdicts changed');
  return rows.join('\n    ');
});

// --- A6: the trail carries it -----------------------------------------
check('A6 stages.P.contextModel deep-equals direct call; trail unchanged', () => {
  let diffs = 0;
  const rows = [];
  for (const [text, ctx, , , blockedBy, reason] of BASELINE) {
    const direct = gatePragmatic(text, ctx);
    const pre = runPrefilter(text, ctx);
    const stage = pre.stages && pre.stages.P;
    assert(stage, 'no stages.P for "' + text + '"');
    const modelSame = deepEqual(stage.contextModel, direct.contextModel);
    const trailSame = pre.pass === (blockedBy === null) && pre.blockedBy === blockedBy && pre.reason === reason;
    if (!modelSame || !trailSame) diffs++;
    rows.push((modelSame ? 'model=same' : 'model=DIFF') + ' ' +
      (trailSame ? 'trail=same' : 'trail=DIFF pass=' + pre.pass + ' blockedBy=' + JSON.stringify(pre.blockedBy)) +
      '  "' + text + '"');
  }
  assert(diffs === 0, diffs + ' of ' + BASELINE.length + ' rows differ');
  return rows.join('\n    ');
});

// --- A7: determinism --------------------------------------------------
check('A7 two runs are byte-identical under JSON.stringify', () => {
  const a = JSON.stringify(gatePragmatic(BRIEF_TEXT, BRIEF_CTX));
  const b = JSON.stringify(gatePragmatic(BRIEF_TEXT, BRIEF_CTX));
  assert(a === b, 'gatePragmatic differs between runs');
  const pa = JSON.stringify(runPrefilter(BRIEF_TEXT, BRIEF_CTX).stages.P.contextModel);
  const pb = JSON.stringify(runPrefilter(BRIEF_TEXT, BRIEF_CTX).stages.P.contextModel);
  assert(pa === pb, 'stages.P.contextModel differs between runs');
  return 'identical (' + a.length + ' bytes)';
});

// --- A8: sovereignty --------------------------------------------------
check('A8 no require outside src/ and Node stdlib in the changed modules', () => {
  const builtins = new Set(['assert', 'buffer', 'child_process', 'crypto', 'events', 'fs',
    'http', 'https', 'net', 'os', 'path', 'perf_hooks', 'stream', 'string_decoder',
    'timers', 'tls', 'url', 'util', 'v8', 'vm', 'worker_threads', 'zlib']);
  const files = ['src/gate_pragmatic.js', 'src/prefilter.js'];
  const bad = [];
  const seen = [];
  for (const rel of files) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const re = /require\(\s*(['"])([^'"]+)\1\s*\)/g;
    let m;
    while ((m = re.exec(src)) !== null) {
      const spec = m[2];
      seen.push(rel + ' -> ' + spec);
      const ok = spec.startsWith('./') || spec.startsWith('../') || spec.startsWith('node:') ||
        builtins.has(spec.replace(/^node:/, ''));
      if (!ok) bad.push(rel + ' -> ' + spec);
    }
  }
  assert(bad.length === 0, 'non-sovereign require(s): ' + JSON.stringify(bad));
  const probeSrc = fs.readFileSync(__filename, 'utf8');
  const pre = /require\(\s*(['"])([^'"]+)\1\s*\)/g;
  let pm;
  while ((pm = pre.exec(probeSrc)) !== null) {
    const spec = pm[2];
    const ok = spec.startsWith('./') || spec.startsWith('../') || spec.startsWith('node:');
    assert(ok, 'probe requires outside stdlib/src: ' + spec);
  }
  return seen.length + ' specifiers, all relative or stdlib';
});

// --- print ------------------------------------------------------------
let passed = 0;
for (const r of results) {
  if (r.ok) passed++;
  console.log((r.ok ? 'PASS' : 'FAIL') + '  ' + r.name);
  if (r.detail) console.log('      ' + String(r.detail).replace(/\n/g, '\n      '));
}
console.log('');
console.log('probe: ' + passed + ' of ' + results.length);
process.exit(passed === results.length ? 0 : 1);
