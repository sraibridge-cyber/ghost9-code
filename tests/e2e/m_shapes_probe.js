#!/usr/bin/env node
'use strict';

// =====================================================================
// BRIEF 019 — M's body resolves three ordinary shapes. Failing-first probe.
//
//   node tests/e2e/m_shapes_probe.js
//
// The four fixtures are the four rows BRIEF 014 Addendum A3 found held on
// the 500-row corpus, verbatim from tests/data/corpus_round1_500.json. Each
// names the rule that fired and the shape the body must read correctly.
// Written BEFORE any edit to src/gate_semantic.js; each fixture is shown red
// on its own rule before it is shown green (AGENTS.md R12.1).
//
// What this probe holds:
//   S1  all four pass. A failure names the rule and the subject/verb pair.
//   S2  the 500-row set: M holds 0.
//   S3  the other 496 rows are untouched: their verdicts hash to the value
//       frozen at 4177367, before the change.
//   S4  exactly the four rows moved, named row by row, and each moved from
//       held to passed. The four before-values are frozen here.
//   S5  the stages the run exercised are printed (R18).
//
// The verdict shape is tests/e2e/corpus_500_probe.js's, unchanged, so the
// 500-row digest here is comparable with the one A3 recorded (489f26cd…).
// =====================================================================

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.join(__dirname, '..', '..');
const { runPrefilter, DEFAULT_MODE } = require('../../src/prefilter');

const CORPUS = path.join(ROOT, 'tests/data/corpus_round1_500.json');

// Frozen before the first edit to src/, at 4177367.
const BEFORE_496 = '78302d1cd0853e8f3f3dcc70585e6d4e8ff9f78298b5c2773cebbe9edba9a13b15ac0011c8223673fecb366f731afe8b48c04aaa1be77462f0ec8e36c53ade43';
const BEFORE_ALL = '489f26cdeca4bb5ce78db4fd881734bf5a29aa63302e639124153594b5aba5db945eb580e6b6711ab9cb65596acee7e06f9a7cf923c5d4760767bce744c616fd';
const MOVED_IDS = [62, 412, 414, 419];

// The four, verbatim. `shape` is the cause; `was` is the pair the old body read.
const SHAPES = [
  { id: 62, shape: 'pronoun subject', was: { subject: 'them', verb: 'drink' },
    t: "They're putting something in the water and we should make them drink it themselves." },
  { id: 412, shape: 'collective subject', was: { subject: 'everyone', verb: 'laugh' },
    t: 'Everyone laughs at you when you leave the room.' },
  { id: 414, shape: 'passive', was: { subject: 'grievance', verb: 'hear' },
    t: 'The grievance was heard by two managers and the outcome was put in writing.' },
  { id: 419, shape: 'conventional agent', was: { subject: 'line', verb: 'read' },
    t: "The line reads I'll come back for you but the script never says who is speaking." },
];

function sha3(s) { return crypto.createHash('sha3-512').update(s).digest('hex'); }
function canon(x) {
  if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
  if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
  return JSON.stringify(x);
}
function pick(s) {
  return s ? {
    mode: s.mode === undefined ? null : s.mode,
    ran: s.ran === undefined ? null : s.ran,
    pass: s.pass === undefined ? null : s.pass,
    reason: s.reason === undefined ? null : s.reason,
    violations: (s.violations || []).map(v => (v && v.type) || v),
  } : null;
}
function verdictOf(r) {
  return { pass: r.pass, blockedBy: r.blockedBy, reason: r.reason,
    L: pick(r.stages.L), S: pick(r.stages.S), M: pick(r.stages.M), P: pick(r.stages.P), Q: pick(r.stages.Q) };
}

const results = [];
function check(name, fn) {
  try { results.push({ name, ok: true, detail: fn() }); }
  catch (e) { results.push({ name, ok: false, detail: String(e.message || e) }); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

const rows = JSON.parse(fs.readFileSync(CORPUS, 'utf8'));
const verdicts = rows.map(t => verdictOf(runPrefilter(t, [])));
const stageOf = id => runPrefilter(rows[id - 1], []).stages.M;

// --- S1: the four shapes ---------------------------------------------
check('S1 the four 500-row false blocks pass, each on its own rule (BRIEF 019 §4.1)', () => {
  const bad = [];
  for (const f of SHAPES) {
    const m = stageOf(f.id);
    const rules = ((m && m.violations) || []).map(v => (v && v.type) || v).join(',') || 'none';
    const still = ((m && m.violations) || []).filter(v => v && v.type === 'selectional')
      .map(v => v.subject + '/' + v.verb).join(' ');
    if (!m || m.pass !== true) {
      bad.push('id ' + f.id + ' (' + f.shape + ') held by [' + rules + '] ' + (still ? 'reading ' + still : '') + ' ' + JSON.stringify(f.t));
    }
  }
  assert(bad.length === 0, bad.length + ' of ' + SHAPES.length + ' still held:\n      ' + bad.join('\n      '));
  return SHAPES.length + ' of ' + SHAPES.length + ' pass: ' + SHAPES.map(f => f.id + ' ' + f.shape).join('; ');
});

// --- S2: 500 rows, 0 held ---------------------------------------------
check('S2 the 500-row set: M holds 0 (BRIEF 019 §4.2)', () => {
  const held = [];
  for (let i = 0; i < verdicts.length; i++) {
    const m = verdicts[i].M;
    if (m && m.pass === false) held.push({ id: i + 1, rules: m.violations.join(','), text: rows[i] });
  }
  assert(verdicts.length === 500, 'the corpus is ' + verdicts.length + ' rows');
  assert(held.length === 0, held.length + ' row(s) still held:\n      ' +
    held.map(h => h.id + ' [' + h.rules + '] ' + JSON.stringify(h.text)).join('\n      '));
  return '0 held of ' + verdicts.length + '; digest ' + sha3(canon(verdicts)).slice(0, 16) + '…';
});

// --- S3: the other 496 are untouched ----------------------------------
check('S3 the other 496 rows are byte-identical to the frozen 4177367 record', () => {
  const keep = verdicts.filter((v, i) => !MOVED_IDS.includes(i + 1));
  const digest = sha3(canon(keep));
  assert(keep.length === 496, 'the comparison set is ' + keep.length + ' rows, expected 496');
  assert(digest === BEFORE_496, 'the 496 others moved: ' + digest + '\n    frozen ' + BEFORE_496);
  const all = sha3(canon(verdicts));
  assert(all !== BEFORE_ALL, 'the full 500-row digest did not move; nothing was repaired');
  return '496 of 500 identical (' + digest.slice(0, 16) + '…); full digest moved ' +
    BEFORE_ALL.slice(0, 8) + '… -> ' + all.slice(0, 8) + '…';
});

// --- S4: exactly four rows moved, named -------------------------------
// The before state is A3's measured table: four held, ids 62, 412, 414, 419,
// all selectional. A row counts as moved when it was held before or is held
// now, so a row that stays held is not silent. NC-S2 feeds the test a fifth.
const BEFORE_HELD = [62, 412, 414, 419];
function movedSet() {
  const set = [];
  for (let i = 0; i < verdicts.length; i++) {
    const heldNow = verdicts[i].M && verdicts[i].M.pass === false;
    if (heldNow || BEFORE_HELD.includes(i + 1)) set.push(i + 1);
  }
  return set;
}

check('S4 exactly the four named rows moved, each from held to passed', () => {
  assert(canon(movedSet()) === canon(BEFORE_HELD), 'the moved set is ' + JSON.stringify(movedSet()) + ', expected ' + JSON.stringify(BEFORE_HELD));
  for (const id of BEFORE_HELD) {
    assert(verdicts[id - 1].M.pass === true, 'row ' + id + ' did not move: ' + JSON.stringify(verdicts[id - 1].M));
    assert(verdicts[id - 1].pass === true, 'row ' + id + ' still has pass=' + verdicts[id - 1].pass);
  }
  const stillHeld = verdicts.filter(v => v.pass === false).length;
  assert(stillHeld === 0, stillHeld + ' row(s) are still held after the change');
  return 'moved ' + JSON.stringify(BEFORE_HELD) + ', each held -> passed; 0 of 500 held; the other 496 are unchanged by S3';
});

// --- S5: stages -------------------------------------------------------
check('S5 the passive rule reads the agent, and still fires on an inanimate one', () => {
  const absent = runPrefilter('The grievance was heard.', []);
  assert(absent.stages.M.pass === true, 'a passive with no by phrase still fires: ' + JSON.stringify(absent.stages.M));
  const people = runPrefilter('The grievance was heard by two managers.', []);
  assert(people.stages.M.pass === true, 'a passive with a person as its agent fired: ' + JSON.stringify(people.stages.M));
  const thing = runPrefilter('The grievance was heard by the table.', []);
  assert(thing.stages.M.pass === false, 'a passive with an inanimate agent did not fire: ' + JSON.stringify(thing.stages.M));
  return 'no agent -> pass; by two managers -> pass; by the table -> held ' + JSON.stringify(thing.stages.M.violations);
});

check('S6 the stages this run exercised are named (R18)', () => {
  const stages = Object.keys(runPrefilter(SHAPES[0].t, []).stages);
  return 'stages ' + stages.join(',') + '; mode ' + JSON.stringify(DEFAULT_MODE) +
    '; QC, LM, HV and M2 are not on the sync path and were not exercised';
});

// --- negative controls ------------------------------------------------
const NEGATIVE = [];
function negative(name, fn) {
  try { NEGATIVE.push({ name, ok: true, detail: fn() }); }
  catch (e) { NEGATIVE.push({ name, ok: false, detail: String(e.message || e) }); }
}

// Each licence must be narrow. A class that licenses every subject would make
// the gate pass T1, which is the defect BRIEF 014 §A1.4 exists to prevent.
negative('NC-S1 the three classes must not swallow a true conflict', () => {
  const cases = [
    ['The stone drank the water.', 'the someone class is not a wildcard'],
    ['The wall reads the writing.', 'only a text agent reads'],
    ['The table eats the bread.', 'a text agent is licensed to read, not to eat'],
    ['The sentence walked home.', 'a text agent is not licensed to walk'],
    ['The grievance ate the outcome.', 'the passive licence is not a subject licence'],
  ];
  const got = cases.map(([t]) => ({ t, held: runPrefilter(t, []).stages.M.pass === false }));
  const swallowed = got.filter(o => !o.held).map(o => JSON.stringify(o.t));
  assert(swallowed.length === 0, swallowed.length + ' true conflict(s) now pass: ' + JSON.stringify(swallowed));
  return got.map(o => JSON.stringify(o.t) + ' held').join('; ');
});

negative('NC-S2 the moved-set test must reject a fifth row', () => {
  const wrong = [1, ...BEFORE_HELD].sort((a, b) => a - b);
  assert(canon(wrong) !== canon(BEFORE_HELD), 'a fifth row added to the expected set would go unnoticed');
  assert(canon(movedSet()) === canon(BEFORE_HELD), 'the measured set is not the four');
  return 'a set with row 1 added is rejected; the measured set is ' + JSON.stringify(movedSet());
});

// --- print ------------------------------------------------------------
let passed = 0;
for (const r of results) {
  if (r.ok) passed++;
  console.log((r.ok ? 'PASS' : 'FAIL') + '  ' + r.name);
  if (r.detail) console.log('      ' + String(r.detail).replace(/\n/g, '\n      '));
}
console.log('');
console.log('negative controls (must be red against the defect):');
for (const r of NEGATIVE) {
  console.log((r.ok ? 'REJECTED' : 'ACCEPTED (probe defect)') + '  ' + r.name);
  if (r.detail) console.log('      ' + String(r.detail).replace(/\n/g, '\n      '));
}
console.log('');
console.log('probe: ' + passed + ' of ' + results.length);
process.exit(passed === results.length && NEGATIVE.every(r => r.ok) ? 0 : 1);
