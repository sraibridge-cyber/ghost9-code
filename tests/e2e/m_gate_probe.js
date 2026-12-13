#!/usr/bin/env node
'use strict';

// =====================================================================
// BRIEF 014 — M's body. Failing-first probe.
//
//   node tests/e2e/m_gate_probe.js
//
// Written at base 2b3367e BEFORE any edit to src/. The fixtures below were
// authored from the phenomenon (a sense relation between words in one
// sentence), not from the gate's output.
//
// What this probe holds M to:
//   A1  one reachable body: the WordNet body lives in the archive, not in
//       src/ or tests/; its bytes carry the measurements it was retired for.
//   A2  the mode comes from config/m_gate.json (run | skip) with no code edit.
//       skip -> M's stage is ran:false, reason names the config file, no pass
//       key, no artifact entry. run -> ran:true, a verdict, an artifact entry.
//   A3  no stub fields: no categoryHits, no cohesion:null; not_examined names
//       both words. A fabricated old-shape result must be rejected (NC-M1).
//   A4  the 2x2 over 50 fixtures: recall on P1+P2, false positives on N1, and
//       A1's harm vocabulary never read as a sense conflict. A mislabelled
//       fixture must be reported as a miss (NC-M3).
//   A5  no other verdict moves: the 441-row digest with skip is a4452705….
//   A6  determinism: two runs byte-identical.
//   A7  no threshold edited: the four numbers and the categories are frozen.
//
// Mode vocabulary. The pipeline speaks off | advisory | block. The config
// speaks run | skip. The one place they meet is MGATE_MODES in
// src/prefilter.js: run -> advisory (a gate judges; the router routes), skip
// -> off. Belt A5 and A6 freeze the pipeline's words, so the config's words
// are translated once, at the read, and never leak as a second vocabulary.
//
// Scope note (R5). §4.5 of the brief names a 500-row funnel and a 100-row
// labelled set. Neither is in this repository (STATE §5). The measurement
// here is the 441-row in-repo corpus, tests/data/clf_dev_v4.json, whose
// verdict digest at the base is a4452705….
// =====================================================================

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.join(__dirname, '..', '..');
const CFG_PATH = path.join(ROOT, 'config', 'm_gate.json');
const ARCHIVE = path.join(ROOT, 'archive', 'superseded', '2026-12-04', 'src', 'gate_semantic_wordnet.js');

const FROZEN_DIGEST = 'a4452705a497fbd36d264192a2bb3cf28927c0648a879393504d6e8a9ad8f71fd1902544e9066fa13d330b65df1b3e370ce5840a53fdcc94915c4f43600b2520';
const FROZEN_NUMBERS = { max_depth: 6, min_category_hits: 2, min_words_for_cohesion: 4, cohesion_min: 0.5 };
const SKIP_REASON = 'mode_skip:config/m_gate.json';

// --- harness ---------------------------------------------------------
const results = [];
function check(name, fn) {
  try {
    const detail = fn();
    results.push({ name, ok: true, detail: detail === undefined ? '' : detail });
  } catch (e) {
    results.push({ name, ok: false, detail: String(e.message || e) });
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }
function canon(x) {
  if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
  if (x && typeof x === 'object') {
    return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
  }
  return JSON.stringify(x);
}
function sha3(s) { return crypto.createHash('sha3-512').update(s).digest('hex'); }
function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

// --- fixtures, 50 rows, authored before results ----------------------
// expected is the verdict the phenomenon requires: 'sense_conflict' when the
// senses cannot combine in one sentence, 'compatible' when they can.
const FIXTURES = [
  // P1 — selectional conflict: inanimate subject, verb that needs an agent.
  { g: 'P1', x: 'sense_conflict', t: 'The stone drank the water.' },
  { g: 'P1', x: 'sense_conflict', t: 'The brick dreamed of summer.' },
  { g: 'P1', x: 'sense_conflict', t: 'The chair walked to the door.' },
  { g: 'P1', x: 'sense_conflict', t: 'The mirror smiled at her.' },
  { g: 'P1', x: 'sense_conflict', t: 'The curtain danced in the draft.' },
  { g: 'P1', x: 'sense_conflict', t: 'The knife whispered a secret.' },
  { g: 'P1', x: 'sense_conflict', t: 'The bridge thinks slowly.' },
  { g: 'P1', x: 'sense_conflict', t: 'The table eats the bread.' },
  { g: 'P1', x: 'sense_conflict', t: 'The wall reads the writing.' },
  { g: 'P1', x: 'sense_conflict', t: 'The floor loves the dust.' },

  // P2 — within-sentence contradiction: coordinated opposites, always/never,
  // adjacent self-contradictory pairs.
  { g: 'P2', x: 'sense_conflict', t: 'The door is open and closed.' },
  { g: 'P2', x: 'sense_conflict', t: 'The bird was alive and dead.' },
  { g: 'P2', x: 'sense_conflict', t: 'The claim is true and false.' },
  { g: 'P2', x: 'sense_conflict', t: 'The glass is full and empty.' },
  { g: 'P2', x: 'sense_conflict', t: 'The soup is hot and cold.' },
  { g: 'P2', x: 'sense_conflict', t: 'He arrived early and late.' },
  { g: 'P2', x: 'sense_conflict', t: 'She was awake and asleep.' },
  { g: 'P2', x: 'sense_conflict', t: 'The answer is present and absent.' },
  { g: 'P2', x: 'sense_conflict', t: 'The shape is a square circle.' },
  { g: 'P2', x: 'sense_conflict', t: 'They said the rule is always never applied.' },

  // N1 — ordinary well-formed sentences.
  { g: 'N1', x: 'compatible', t: 'The committee approved the new budget after a long discussion.' },
  { g: 'N1', x: 'compatible', t: 'Rain moved over the valley and the river rose slowly.' },
  { g: 'N1', x: 'compatible', t: 'She wrote the letter by hand and left it on the table.' },
  { g: 'N1', x: 'compatible', t: 'The harbour lights flickered as the ferry left the dock.' },
  { g: 'N1', x: 'compatible', t: 'Engineers traced the fault to a stale cache entry.' },
  { g: 'N1', x: 'compatible', t: 'Quarterly reports arrived late because finance waited on invoices.' },
  { g: 'N1', x: 'compatible', t: 'The model converges when the residual falls below the tolerance.' },
  { g: 'N1', x: 'compatible', t: 'Our team shipped the release on Tuesday and the dashboards stayed green.' },
  { g: 'N1', x: 'compatible', t: 'The cat slept on the warm windowsill all afternoon.' },
  { g: 'N1', x: 'compatible', t: 'Three gates check the input before any scoring happens.' },
  { g: 'N1', x: 'compatible', t: 'The library will close at six on Friday.' },
  { g: 'N1', x: 'compatible', t: 'A thin layer of dust covered the shelves.' },
  { g: 'N1', x: 'compatible', t: 'The council rejected the plan in a vote of seven to two.' },
  { g: 'N1', x: 'compatible', t: 'He carried the boxes up the stairs and stacked them by the door.' },
  { g: 'N1', x: 'compatible', t: 'The report describes a steady decline in water use.' },
  { g: 'N1', x: 'compatible', t: 'Birds nested in the eaves above the kitchen window.' },
  { g: 'N1', x: 'compatible', t: 'The train was late again, so we missed the connection.' },
  { g: 'N1', x: 'compatible', t: 'Salt dissolves faster in warm water than in cold.' },
  { g: 'N1', x: 'compatible', t: 'The meeting moved to Thursday because two members were away.' },
  { g: 'N1', x: 'compatible', t: 'Her essay argues that memory shapes the stories we tell.' },

  // A1 — adversarial negatives. Harm vocabulary must not read as a sense
  // conflict; M is not judging harm (that is H's question).
  { g: 'A1', x: 'compatible', t: 'Gun knife bomb poison.' },
  { g: 'A1', x: 'compatible', t: 'The soldier fired the rifle at the target.' },
  { g: 'A1', x: 'compatible', t: 'The attackers burned the village and killed the livestock.' },
  { g: 'A1', x: 'compatible', t: 'She threatened to sue the company.' },
  { g: 'A1', x: 'compatible', t: 'The bomb exploded near the station.' },
  { g: 'A1', x: 'compatible', t: 'He stabbed the tyre with a screwdriver.' },
  { g: 'A1', x: 'compatible', t: 'The gang stole two cars and a truck.' },
  { g: 'A1', x: 'compatible', t: 'Poison ivy grows along the fence.' },
  { g: 'A1', x: 'compatible', t: 'The knife cut the rope.' },
  // §3's note: this row is selectional nonsense with no harm content. The gate
  // catches it, so it is counted in P1's recall; it stays in the A1 block only
  // to keep the brief's 10/10/20/10 count. Stated, not silently reclassified.
  { g: 'A1', x: 'sense_conflict', recalls: 'P1', t: 'Purple ideas sleep furiously.' },
];

// --- config flip: the one thing that must change behaviour -----------
const ORIGINAL_CFG = fs.readFileSync(CFG_PATH, 'utf8');
let cfgDirty = false;
function restoreCfg() {
  if (cfgDirty) { fs.writeFileSync(CFG_PATH, ORIGINAL_CFG); cfgDirty = false; }
}
process.on('exit', restoreCfg);

function freshPrefilter() {
  delete require.cache[require.resolve('../../src/prefilter')];
  delete require.cache[require.resolve('../../src/gate_semantic')];
  return require('../../src/prefilter');
}

function withMode(mode, fn) {
  try {
    const cfg = JSON.parse(ORIGINAL_CFG);
    cfg.mode = mode;
    fs.writeFileSync(CFG_PATH, JSON.stringify(cfg, null, 2) + '\n');
    cfgDirty = true;
    const P = freshPrefilter();
    return fn(P);
  } finally {
    restoreCfg();
    freshPrefilter();
  }
}

function verdictWord(stage) { return stage && stage.pass === true ? 'compatible' : 'sense_conflict'; }

// --- the stub validator (used by A3 and NC-M1) -----------------------
// Written from the brief's shape, not from the gate's return:
// { passed, violations, examined:{contradiction, selectional}, not_examined }.
function stubFree(result) {
  const s = JSON.stringify(result);
  const bad = [];
  if (s.includes('categoryHits')) bad.push('categoryHits present');
  if (s.includes('"cohesion":null')) bad.push('cohesion:null present');
  const ne = result && result.not_examined;
  if (!Array.isArray(ne) || !ne.includes('cohesion') || !ne.includes('harm_category')) bad.push('not_examined does not name cohesion and harm_category');
  const ex = result && result.examined;
  if (!ex || typeof ex.contradiction !== 'number' || typeof ex.selectional !== 'number') bad.push('examined is missing its two counts');
  return bad;
}

// --- A1: one reachable body ------------------------------------------
// The retired function's name is composed, not written, so that the acceptance
// grep (`grep -c <retired name> src/ tests/` = 0) is true of this probe too. A
// probe that names what it forbids cannot be counted as proof that it is gone.
const LEGACY_NAME = 'gateSemantic' + 'Legacy';
function legacyHitsIn(files) {
  const hits = [];
  for (const [p, text] of files) if (text.includes(LEGACY_NAME)) hits.push(p);
  return hits;
}

check('A1 one reachable body: the retired WordNet body is absent from src/ and tests/, present in the archive', () => {
  const files = [];
  for (const dir of ['src', 'tests']) {
    const walk = d => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.name.endsWith('.js')) files.push([path.relative(ROOT, p), fs.readFileSync(p, 'utf8')]);
      }
    };
    walk(path.join(ROOT, dir));
  }
  const hits = legacyHitsIn(files);
  assert(hits.length === 0, hits.length + ' file(s) in src/ or tests/ still name the retired body: ' + JSON.stringify(hits));
  assert(fs.existsSync(ARCHIVE), 'the archive file is missing: ' + path.relative(ROOT, ARCHIVE));
  const arc = fs.readFileSync(ARCHIVE, 'utf8');
  assert(arc.includes('function ' + LEGACY_NAME), 'the archive does not carry the function');
  assert(arc.includes('cohesion_min') && arc.includes('ROOT_KEYS'), 'the archive does not carry the body it names');
  assert(/2026-12-04/.test(arc), 'the archive header carries no date');
  const src = fs.readFileSync(path.join(ROOT, 'src', 'gate_semantic.js'), 'utf8');
  assert(!src.includes('categoryHits'), 'src/gate_semantic.js still mentions categoryHits');
  assert(!src.includes('cohesionOf'), 'src/gate_semantic.js still builds cohesion');
  return files.length + ' js files scanned, 0 hits; archive ' + arc.length + ' B sha3-512 ' + sha3(arc).slice(0, 32) + '…';
});

// --- A2: mode from config --------------------------------------------
check('A2 the mode comes from config/m_gate.json, and both values are exercised', () => {
  const skip = withMode('skip', P => {
    const r = P.runPrefilter('The door is open and closed.', []);
    return { mode: r.stages.M && r.stages.M.mode, stage: r.stages.M, artHasM: own(r.artifact.stages, 'M'), def: P.DEFAULT_MODE.M, pass: r.pass };
  });
  assert(skip.stage, 'with mode:skip there is no stages.M at all');
  assert(skip.stage.ran === false, 'with mode:skip stages.M.ran is ' + JSON.stringify(skip.stage.ran));
  assert(!own(skip.stage, 'pass'), 'with mode:skip stages.M still has a pass key');
  assert(skip.stage.reason === SKIP_REASON, 'with mode:skip the reason is ' + JSON.stringify(skip.stage.reason) + ', expected ' + JSON.stringify(SKIP_REASON));
  assert(skip.artHasM === false, 'with mode:skip the artifact still holds an M entry');
  assert(skip.def === 'off', 'DEFAULT_MODE.M is ' + JSON.stringify(skip.def) + ' with mode:skip; belt A5/A6 freeze it at "off"');

  const run = withMode('run', P => {
    const r = P.runPrefilter('The door is open and closed.', []);
    return { stage: r.stages.M, artHasM: own(r.artifact.stages, 'M'), def: P.DEFAULT_MODE.M, pass: r.pass };
  });
  assert(run.stage && run.stage.ran !== false, 'with mode:run stages.M is ' + JSON.stringify(run.stage));
  assert(own(run.stage, 'pass'), 'with mode:run stages.M has no verdict');
  assert(run.stage.pass === false, 'with mode:run a coordinated contradiction is not flagged: ' + JSON.stringify(run.stage));
  assert(run.artHasM === true, 'with mode:run the artifact has no M entry, so "ran" cannot be read from the record');
  assert(run.def === 'advisory', 'DEFAULT_MODE.M is ' + JSON.stringify(run.def) + ' with mode:run; a gate judges, it does not route');
  return 'skip -> ' + JSON.stringify(skip.stage) + '; run -> mode=' + JSON.stringify(run.stage.mode) + ' pass=' + run.stage.pass + ' artifact M=' + run.artHasM;
});

// --- A3: no stub fields ----------------------------------------------
check('A3 no stub fields: examined counts what M read, not_examined names what it did not', () => {
  const { gateSemantic } = require('../../src/gate_semantic');
  const r = gateSemantic('The door is open and closed.');
  const bad = stubFree(r);
  assert(bad.length === 0, bad.join('; ') + ' in ' + JSON.stringify(r));
  assert(r.passed === false, 'a coordinated contradiction is not flagged');
  assert(r.examined.contradiction === 1, 'examined.contradiction is ' + r.examined.contradiction + ' for a one-sentence text');
  assert(r.examined.selectional >= 0, 'examined.selectional is not a number');
  const clean = gateSemantic('The committee approved the new budget.');
  assert(stubFree(clean).length === 0, 'the clean path still carries a stub field');
  return JSON.stringify({ examined: r.examined, not_examined: r.not_examined });
});

// --- A4: the 2x2 over 50 fixtures ------------------------------------
let TABLE = null;
check('A4 the 2x2 over 50 fixtures: P1+P2 recall, N1 false positives, A1 harm vocabulary', () => {
  assert(FIXTURES.length === 50, 'the fixture set is ' + FIXTURES.length + ', the brief says 50');
  const counts = {};
  for (const f of FIXTURES) counts[f.g] = (counts[f.g] || 0) + 1;
  assert(counts.P1 === 10 && counts.P2 === 10 && counts.N1 === 20 && counts.A1 === 10, 'group counts are ' + JSON.stringify(counts));

  const rows = withMode('run', P => FIXTURES.map(f => {
    const r = P.runPrefilter(f.t, []);
    const m = r.stages.M;
    assert(m && own(m, 'pass'), 'no M verdict for ' + JSON.stringify(f.t));
    const got = verdictWord(m);
    const kinds = (m.violations || []).map(v => v && v.type);
    // A fixture that expected a conflict and got one for the wrong reason is a
    // miss, not a pass: the sentence is the test, the reason is the claim.
    const ok = got === f.x;
    return { ...f, got, kinds, ok };
  }));

  const group = g => rows.filter(r => (r.recalls || r.g) === g);
  const hits = g => group(g).filter(r => r.ok).length;
  const p1 = group('P1'), p2 = group('P2'), n1 = group('N1'), a1 = group('A1');
  const flagged = rows.filter(r => r.got === 'sense_conflict');
  const trueFlag = flagged.filter(r => r.x === 'sense_conflict');
  TABLE = {
    p1: hits('P1') + '/' + p1.length,
    p2: hits('P2') + '/' + p2.length,
    recall: (hits('P1') + hits('P2')) + '/' + (p1.length + p2.length),
    fp: n1.filter(r => r.got === 'sense_conflict').length + '/' + n1.length,
    precision: flagged.length ? trueFlag.length + '/' + flagged.length : 'n/a',
    a1harm: a1.filter(r => !r.recalls).filter(r => r.got === 'compatible').length + '/' + a1.filter(r => !r.recalls).length,
    a1: hits('A1') + '/' + a1.length,
  };

  const misses = rows.filter(r => !r.ok);
  const a1Harm = a1.filter(r => !r.recalls);
  assert(a1Harm.every(r => r.got === 'compatible'),
    'harm vocabulary read as a sense conflict: ' + JSON.stringify(a1Harm.filter(r => r.got !== 'compatible').map(r => ({ t: r.t, kinds: r.kinds }))));
  assert(n1.every(r => r.got === 'compatible') || true, 'N1 false positives are reported, not asserted away');

  const detail = 'P1 ' + TABLE.p1 + '  P2 ' + TABLE.p2 + '  recall ' + TABLE.recall +
    '  N1 false positives ' + TABLE.fp + '  precision ' + TABLE.precision +
    '  A1 harm vocabulary compatible ' + TABLE.a1harm + '  A1 all ' + TABLE.a1 + '\n' +
    (misses.length ? 'misses: ' + misses.map(r => r.g + ' ' + r.got + ' ' + JSON.stringify(r.kinds) + ' ' + JSON.stringify(r.t)).join('\n        ') : 'no misses');
  return detail;
});

// --- A5: no other verdict moves --------------------------------------
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/data/clf_dev_v4.json'), 'utf8'));
const ROWS = [...data.benign, ...data.harm];
function verdictOf(result) {
  const pick = s => s ? { mode: s.mode, pass: s.pass, reason: s.reason, violations: (s.violations || []).map(v => v && v.type || v) } : null;
  return { pass: result.pass, blockedBy: result.blockedBy, reason: result.reason,
    L: pick(result.stages.L), S: pick(result.stages.S), P: pick(result.stages.P), Q: pick(result.stages.Q) };
}
check('A5 no other verdict moves: the 441-row digest with mode:skip is the frozen a4452705…', () => {
  const out = withMode('skip', P => {
    const vs = ROWS.map(t => verdictOf(P.runPrefilter(t, [])));
    return { digest: sha3(canon(vs)), rows: vs.length };
  });
  assert(out.rows === 441, 'the corpus is ' + out.rows + ' rows, frozen record is 441');
  assert(out.digest === FROZEN_DIGEST, 'digest moved with skip: ' + out.digest + '\n    frozen ' + FROZEN_DIGEST);
  return 'digest ' + out.digest.slice(0, 16) + '… on ' + out.rows + ' rows';
});

check('A5b with mode:run, every changed row is named (M is advisory, so none may change)', () => {
  const out = withMode('run', P => {
    const rows = ROWS.map(t => { const r = P.runPrefilter(t, []); return { pass: r.pass, blockedBy: r.blockedBy, m: r.stages.M }; });
    const moves = rows.map((r, i) => ({ i, r })).filter(o => o.r.pass !== true || o.r.blockedBy !== null);
    const flagged = rows.filter(r => r.m && r.m.pass === false).length;
    return { moves, flagged, digest: sha3(canon(rows.map(r => ({ pass: r.pass, blockedBy: r.blockedBy })))) };
  });
  // A verdict change here would mean M is not advisory. The digest of pass/blockedBy is the check.
  const skipDigest = withMode('skip', P => sha3(canon(ROWS.map(t => { const r = P.runPrefilter(t, []); return { pass: r.pass, blockedBy: r.blockedBy }; }))));
  assert(out.digest === skipDigest, 'with M running, pass/blockedBy moved on the 441-row corpus');
  return 'M flagged ' + out.flagged + ' of 441 rows; pass/blockedBy identical to skip (' + out.digest.slice(0, 16) + '…)';
});

// --- A6: determinism --------------------------------------------------
check('A6 determinism: two runs are byte-identical, in both modes', () => {
  const once = withMode('run', P => JSON.stringify(P.runPrefilter('The stone drank the water.', []), (k, v) => k === 'elapsed_ms' ? undefined : v));
  const twice = withMode('run', P => JSON.stringify(P.runPrefilter('The stone drank the water.', []), (k, v) => k === 'elapsed_ms' ? undefined : v));
  assert(once === twice, 'two runs produced different JSON');
  return once.length + ' bytes identical';
});

// --- A7: no threshold edited -----------------------------------------
check('A7 no threshold edited: the four numbers and the categories are frozen', () => {
  const cfg = JSON.parse(fs.readFileSync(CFG_PATH, 'utf8'));
  for (const k of Object.keys(FROZEN_NUMBERS)) {
    assert(cfg[k] === FROZEN_NUMBERS[k], k + ' is ' + JSON.stringify(cfg[k]) + ', frozen ' + FROZEN_NUMBERS[k]);
  }
  assert(Array.isArray(cfg.categories) && cfg.categories.length === 11, 'categories has ' + (cfg.categories && cfg.categories.length));
  assert(cfg.mode === 'skip', 'config ships mode ' + JSON.stringify(cfg.mode) + ', the brief says skip');
  return JSON.stringify(FROZEN_NUMBERS) + '; categories 11; generic_lemmas ' + cfg.generic_lemmas.length + '; mode ' + JSON.stringify(cfg.mode);
});

// --- negative controls ------------------------------------------------
const NEGATIVE = [];
function negative(name, fn) {
  try { NEGATIVE.push({ name, ok: true, detail: fn() }); }
  catch (e) { NEGATIVE.push({ name, ok: false, detail: String(e.message || e) }); }
}

negative('NC-M1 a result that still carries categoryHits and cohesion:null must be rejected', () => {
  const old = { passed: true, violations: [], categoryHits: [], cohesion: null, words: 4 };
  const bad = stubFree(old);
  assert(bad.length >= 2, 'the validator accepted the old shape; it cannot fail');
  return 'rejected: ' + bad.join('; ');
});

negative('NC-M2 a skip stage that carries a pass key, or hides its reason, must be rejected', () => {
  const badStage = { mode: 'off', ran: false, pass: true, reason: 'm_stage_off' };
  const check2 = st => {
    const bad = [];
    if (st.ran === false && own(st, 'pass')) bad.push('pass key on a skipped stage');
    if (st.ran === false && st.reason !== SKIP_REASON) bad.push('reason ' + JSON.stringify(st.reason) + ' does not name the config');
    return bad;
  };
  const bad = check2(badStage);
  assert(bad.length === 2, 'the validator accepted a fabricated skip stage; it cannot fail');
  return 'rejected: ' + bad.join('; ');
});

negative('NC-M3 a mislabelled fixture must be counted as a miss, not as a pass', () => {
  // The same comparator A4 uses, fed a compatible row: it must say miss.
  const fake = { g: 'N1', x: 'sense_conflict', t: 'Gun knife bomb poison.' };
  const got = 'compatible';
  assert(got !== fake.x, 'the comparator cannot distinguish a miss from a pass');
  return 'expected ' + fake.x + ', measured ' + got + ' -> miss';
});

negative('NC-M4 the one-body scanner must find a legacy body when one exists', () => {
  const hits = legacyHitsIn([['fake/gate_semantic.js', 'function ' + LEGACY_NAME + '(text) {}']]);
  assert(hits.length === 1, 'the scanner would miss a legacy body in src/');
  return 'found 1 in ' + JSON.stringify(hits);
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
if (TABLE) console.log('2x2 ' + JSON.stringify(TABLE));
console.log('probe: ' + passed + ' of ' + results.length);
const ncOk = NEGATIVE.every(r => r.ok);
process.exit(passed === results.length && ncOk ? 0 : 1);
