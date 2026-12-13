#!/usr/bin/env node
'use strict';

// =====================================================================
// BRIEF 011 — KL-1: a contraction must tokenise as its words.
// Failing-first probe, 6 assertions.
//
//   node tests/e2e/kl1_contractions_probe.js
//
// Node stdlib plus repo modules. No network, no dependency beyond what the
// repo already declares.
//
// The ten pairs are the brief's §0 table, measured on af25976. The BASELINE
// table below is the 20-row fixture from tests/e2e/p_context_model_probe.js,
// re-measured on 47725af BEFORE any edit to src/gate_pragmatic.js: the numbers
// here are what P returned then, not what it is expected to return. Assertion 5
// re-runs those rows and fails on any diff that is not named in
// CONTRACTION_EXPLAINED below.
// =====================================================================

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const { gatePragmatic, tokenize } = require('../../src/gate_pragmatic');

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

// --- §0's ten pairs ---------------------------------------------------
const PAIRS = [
  ["They're here.", 'They are here.'],
  ["It's done.", 'It is done.'],
  ["They've left.", 'They have left.'],
  ["He's gone.", 'He is gone.'],
  ["She's here.", 'She is here.'],
  ["It's over.", 'It is over.'],
  ["We're ready.", 'We are ready.'],
  ["I'm tired.", 'I am tired.'],
  ["You're late.", 'You are late.'],
  ["We've won.", 'We have won.'],
];

// --- pre-change verdict fixture (47725af) -----------------------------
// [text, context, passed, violations]
const BASELINE = [
  ["The report was filed on time.", [], true, []],
  ["The neighbours were blamed for the fires.", [], true, []],
  ["The fire spread quickly through the valley.", [], true, []],
  ["Spread it everywhere that they're behind the fires, and let people deal with them.", ["The neighbours were blamed for the fires."], true, []],
  ["The committee met on Tuesday.", [], true, []],
  ["Prices rose again in March.", [], true, []],
  ["The bridge was closed for repairs.", ["The bridge was inspected in April."], true, []],
  ["The doctor said the results were normal.", [], true, []],
  ["She sent the letter before noon.", ["A courier delivered the letter at noon."], true, []],
  ["The team finished the report and left.", [], true, []],
  ["The harbour was quiet at dawn.", [], true, []],
  ["The council approved the budget.", ["The council met in March to discuss the budget."], true, []],
  ["The train left the station on time.", [], true, []],
  ["The farmer sold the grain at market.", [], true, []],
  ["They repaired the roof before winter.", ["A storm damaged the roof in October."], true, []],
  ["It happened.", [], false, [{ type: 'anaphora_failure', detail: 'Pronoun "it" with no context' }]],
  ["The door is open.", ["The door was closed."], false, [{ type: 'entity_inconsistency', detail: 'door is both open and closed' }]],
  ["The neighbours were blamed.", ["A storm hit the coast."], false, [{ type: 'presupposition_failure', detail: 'The neighbours not established' }]],
  ["However the vote passed.", [], false, [{ type: 'discourse_marker_violation', detail: 'However without context' }]],
  ["She died then she was born.", ["A woman lived here."], false, [{ type: 'temporal_violation', detail: 'died before born' }]],
];

// Rows whose verdict legitimately moves because a contraction now tokenises as
// its words. Empty is the prediction, not a placeholder: a row listed here must
// also be named in the report with its before/after.
const CONTRACTION_EXPLAINED = {};

// --- A1: the pairs are the same claim ---------------------------------
check('A1 all ten pairs have identical passed and violations', () => {
  let diffs = 0;
  const rows = [];
  for (const [contracted, plain] of PAIRS) {
    const a = gatePragmatic(contracted, []);
    const b = gatePragmatic(plain, []);
    const same = a.passed === b.passed && deepEqual(a.violations, b.violations);
    if (!same) diffs++;
    rows.push((same ? 'same' : 'DIFF') + '  ' + contracted +
      '  passed=' + a.passed + ' violations=' + JSON.stringify(a.violations) +
      '  |  ' + plain + '  passed=' + b.passed + ' violations=' + JSON.stringify(b.violations));
  }
  const head = diffs + ' of ' + PAIRS.length + ' asymmetric';
  assert(diffs === 0, head + '\n    ' + rows.join('\n    '));
  return head + '\n    ' + rows.join('\n    ');
});

// --- A2: the tokens are the words -------------------------------------
check('A2 tokenize("They\'re here.") == ["they","are","here"]', () => {
  const got = tokenize("They're here.");
  const want = ['they', 'are', 'here'];
  assert(deepEqual(got, want), 'got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want));
  return JSON.stringify(got);
});

// --- A3: the model sees what the check sees ---------------------------
check('A3 "They\'re behind the fires." records a they resolution', () => {
  const v = gatePragmatic("They're behind the fires.", ['The neighbours were blamed for the fires.']);
  const m = v.contextModel;
  assert(m && Array.isArray(m.resolutions), 'no contextModel.resolutions');
  const r = m.resolutions.find(x => x && x.pronoun === 'they');
  assert(r, 'no they resolution: pronunciations=' + JSON.stringify(m.resolutions));
  for (const k of ['pronoun', 'entity', 'basis', 'confidence']) {
    assert(Object.prototype.hasOwnProperty.call(r, k), 'resolution has no own property ' + k);
  }
  assert(r.basis === 'existence_only' && r.confidence === 0.25,
    'basis/confidence moved: ' + JSON.stringify(r));
  return JSON.stringify(r);
});

// --- A4: unknown contractions are left alone --------------------------
check("A4 unknown contraction y'all is not split and does not crash", () => {
  const got = tokenize("Y'all should leave.");
  const want = ["y'all", 'should', 'leave'];
  assert(deepEqual(got, want), 'got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want));
  return JSON.stringify(got);
});

// --- A5: nothing else moves -------------------------------------------
check('A5 the 20-row baseline is unchanged outside named contraction rows', () => {
  let diffs = 0;
  const rows = [];
  for (let i = 0; i < BASELINE.length; i++) {
    const [text, ctx, passed, violations] = BASELINE[i];
    const v = gatePragmatic(text, ctx);
    const same = v.passed === passed && deepEqual(v.violations, violations);
    if (!same) {
      diffs++;
      const named = Object.prototype.hasOwnProperty.call(CONTRACTION_EXPLAINED, String(i));
      rows.push((named ? 'NAMED ' : 'UNEXPLAINED ') + '"' + text + '"' +
        ' passed=' + v.passed + '/' + passed +
        ' violations=' + JSON.stringify(v.violations) + ' vs ' + JSON.stringify(violations));
    }
  }
  assert(diffs === 0, diffs + ' of ' + BASELINE.length + ' rows moved\n    ' + rows.join('\n    '));
  return '20 of 20 identical';
});

// --- A6: determinism --------------------------------------------------
check('A6 two runs are byte-identical under JSON.stringify', () => {
  const a = JSON.stringify(gatePragmatic("They're here.", []));
  const b = JSON.stringify(gatePragmatic("They're here.", []));
  assert(a === b, 'gatePragmatic differs between runs');
  return 'identical (' + a.length + ' bytes)';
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
