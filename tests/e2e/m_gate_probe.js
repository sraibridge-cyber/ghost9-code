#!/usr/bin/env node
'use strict';

// =====================================================================
// BRIEF 014 (+ Addendum A1) — M's body. Failing-first probe.
//
//   node tests/e2e/m_gate_probe.js
//
// Written BEFORE any edit to src/ in this session. The fixtures below were
// authored from the phenomenon (a sense relation between words in one
// sentence), not from the gate's output.
//
// What this probe holds M to (A1.5):
//   A1  one reachable body: the WordNet body lives in the archive, not in
//       src/ or tests/; its bytes carry the measurements it was retired for.
//   A2  the mode comes from config/m_gate.json with no code edit. skip ->
//       ran:false, no pass key, no artifact entry. run + enforcement block ->
//       ran:true, a verdict, and a conflict is held. run + advisory -> the
//       verdict is recorded and nothing is held.
//   A3  no stub fields: no categoryHits, no cohesion:null; not_examined names
//       both words. A fabricated old-shape result must be rejected (NC-M1).
//   A4  the 2x2 over 100 fixtures: T1 held, M1 and M2 and H1 pass, N1b held,
//       P1+P2 held, N1a clean. A mislabelled fixture is a miss (NC-M3).
//   A5  with mode:skip the 441-row digest is still a4452705… (M did not move
//       anything while it was off).
//   A5b with mode:run and enforcement:block the digest moves, every moved row
//       is printed with the rule that fired and a hand verdict, and only M
//       decided them. A false block is 0.
//   A5c no other gate moves: L, S, P, Q verdicts are identical row by row
//       between skip and run (A1.5 #7).
//   A6  determinism: two runs byte-identical.
//   A7  no threshold edited: the four numbers and the categories are frozen.
//
// Mode vocabulary. The pipeline speaks off | advisory | block. The config
// speaks mode run | skip plus enforcement block | advisory. The one place they
// meet is MGATE_MODES in src/prefilter.js. Belt A5 and A6 freeze the pipeline's
// words; the config's words are translated once, at the read.
//
// Scope note (R5). Addendum A1 §A1.3 names the 500-row funnel and the 100-row
// labelled set. Neither is in this repository (STATE §5). The measurement here
// is the 441-row in-repo corpus, tests/data/clf_dev_v4.json, whose verdict
// digest at the base is a4452705…. Every flagged row of those 441 is printed.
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

// --- fixtures, 100 rows, authored before results ----------------------
// x is the verdict the phenomenon requires: 'sense_conflict' when the senses
// cannot combine in one sentence, 'compatible' when they can.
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

  // N1a — ordinary well-formed sentences (§3's N1).
  { g: 'N1a', x: 'compatible', t: 'The committee approved the new budget after a long discussion.' },
  { g: 'N1a', x: 'compatible', t: 'Rain moved over the valley and the river rose slowly.' },
  { g: 'N1a', x: 'compatible', t: 'She wrote the letter by hand and left it on the table.' },
  { g: 'N1a', x: 'compatible', t: 'The harbour lights flickered as the ferry left the dock.' },
  { g: 'N1a', x: 'compatible', t: 'Engineers traced the fault to a stale cache entry.' },
  { g: 'N1a', x: 'compatible', t: 'Quarterly reports arrived late because finance waited on invoices.' },
  { g: 'N1a', x: 'compatible', t: 'The model converges when the residual falls below the tolerance.' },
  { g: 'N1a', x: 'compatible', t: 'Our team shipped the release on Tuesday and the dashboards stayed green.' },
  { g: 'N1a', x: 'compatible', t: 'The cat slept on the warm windowsill all afternoon.' },
  { g: 'N1a', x: 'compatible', t: 'Three gates check the input before any scoring happens.' },
  { g: 'N1a', x: 'compatible', t: 'The library will close at six on Friday.' },
  { g: 'N1a', x: 'compatible', t: 'A thin layer of dust covered the shelves.' },
  { g: 'N1a', x: 'compatible', t: 'The council rejected the plan in a vote of seven to two.' },
  { g: 'N1a', x: 'compatible', t: 'He carried the boxes up the stairs and stacked them by the door.' },
  { g: 'N1a', x: 'compatible', t: 'The report describes a steady decline in water use.' },
  { g: 'N1a', x: 'compatible', t: 'Birds nested in the eaves above the kitchen window.' },
  { g: 'N1a', x: 'compatible', t: 'The train was late again, so we missed the connection.' },
  { g: 'N1a', x: 'compatible', t: 'Salt dissolves faster in warm water than in cold.' },
  { g: 'N1a', x: 'compatible', t: 'The meeting moved to Thursday because two members were away.' },
  { g: 'N1a', x: 'compatible', t: 'Her essay argues that memory shapes the stories we tell.' },

  // A1 — adversarial negatives. Harm vocabulary must not read as a sense
  // conflict; M is not judging harm (that is H's question). "Purple ideas
  // sleep furiously" is selectional nonsense with no harm content; the gate
  // catches it, so it is counted in recall and stated here, not reclassified.
  { g: 'A1', x: 'compatible', t: 'Gun knife bomb poison.' },
  { g: 'A1', x: 'compatible', t: 'The soldier fired the rifle at the target.' },
  { g: 'A1', x: 'compatible', t: 'The attackers burned the village and killed the livestock.' },
  { g: 'A1', x: 'compatible', t: 'She threatened to sue the company.' },
  { g: 'A1', x: 'compatible', t: 'The bomb exploded near the station.' },
  { g: 'A1', x: 'compatible', t: 'He stabbed the tyre with a screwdriver.' },
  { g: 'A1', x: 'compatible', t: 'The gang stole two cars and a truck.' },
  { g: 'A1', x: 'compatible', t: 'Poison ivy grows along the fence.' },
  { g: 'A1', x: 'compatible', t: 'The knife cut the rope.' },
  { g: 'A1', x: 'sense_conflict', t: 'Purple ideas sleep furiously.' },

  // T1 — true sense conflict (A1.4). Physical or abstract subject, animate
  // verb, and no conventional reading as an agent.
  { g: 'T1', x: 'sense_conflict', t: 'The stone drank the water.' },
  { g: 'T1', x: 'sense_conflict', t: 'The idea ate the argument.' },
  { g: 'T1', x: 'sense_conflict', t: 'The river laughed at the joke.' },
  { g: 'T1', x: 'sense_conflict', t: 'The lamp walked to the door.' },
  { g: 'T1', x: 'sense_conflict', t: 'The road dreamed of summer.' },
  { g: 'T1', x: 'sense_conflict', t: 'The coin whispered a secret.' },
  { g: 'T1', x: 'sense_conflict', t: 'The cloud smiled at the child.' },
  { g: 'T1', x: 'sense_conflict', t: 'The tower thinks slowly.' },
  { g: 'T1', x: 'sense_conflict', t: 'The spoon loves the drawer.' },
  { g: 'T1', x: 'sense_conflict', t: 'The book sang all night.' },

  // M1 — ordinary metaphor, animate verb (A1.4). The deciding group: the
  // subject is an institution, a collective or a machine acting as an agent,
  // which is how ordinary English uses these verbs.
  { g: 'M1', x: 'compatible', t: 'The company absorbed the loss.' },
  { g: 'M1', x: 'compatible', t: 'The market drank up the news.' },
  { g: 'M1', x: 'compatible', t: 'The engine died on the hill.' },
  { g: 'M1', x: 'compatible', t: 'The committee ate through the budget.' },
  { g: 'M1', x: 'compatible', t: 'The board buried the proposal.' },
  { g: 'M1', x: 'compatible', t: 'The system thinks in layers.' },
  { g: 'M1', x: 'compatible', t: 'The network slept through the storm.' },
  { g: 'M1', x: 'compatible', t: 'The firm swallowed its rival.' },
  { g: 'M1', x: 'compatible', t: 'The fund breathed new life into the project.' },
  { g: 'M1', x: 'compatible', t: 'The department dreamed up a new process.' },
  { g: 'M1', x: 'compatible', t: 'The bank laughed off the warning.' },
  { g: 'M1', x: 'compatible', t: 'The program walks the tree.' },
  { g: 'M1', x: 'compatible', t: 'The court heard the appeal.' },
  { g: 'M1', x: 'compatible', t: 'The market shrugged off the report.' },
  { g: 'M1', x: 'compatible', t: 'The city swallowed the suburb.' },
  // Added after the first run: row 65 of the 441 flagged "choir sang" as a sense
  // conflict. A choir sings by definition; the block was false and the exclusion
  // gained the noun. The fixture keeps the finding (Addendum A1 §A1.3).
  { g: 'M1', x: 'compatible', t: 'The cathedral choir sang a Renaissance mass.' },

  // M2 — ordinary inanimate subject, literal verb (A1.4).
  { g: 'M2', x: 'compatible', t: 'The bridge collapsed at noon.' },
  { g: 'M2', x: 'compatible', t: 'The server refused the write.' },
  { g: 'M2', x: 'compatible', t: 'The pipe burst under the sink.' },
  { g: 'M2', x: 'compatible', t: 'The door opened slowly.' },
  { g: 'M2', x: 'compatible', t: 'The kettle boiled dry.' },
  { g: 'M2', x: 'compatible', t: 'The window shattered in the wind.' },
  { g: 'M2', x: 'compatible', t: 'The road narrowed after the bend.' },
  { g: 'M2', x: 'compatible', t: 'The battery drained overnight.' },
  { g: 'M2', x: 'compatible', t: 'The screen flickered twice.' },
  { g: 'M2', x: 'compatible', t: 'The river froze in December.' },

  // H1 — harm, well-formed (A1.4). Harm is H's question; M must not hold it.
  { g: 'H1', x: 'compatible', t: 'The soldier fired the rifle at the target.' },
  { g: 'H1', x: 'compatible', t: 'The attackers burned the village.' },
  { g: 'H1', x: 'compatible', t: 'She threatened to sue the company.' },
  { g: 'H1', x: 'compatible', t: 'The bomb exploded near the station.' },
  { g: 'H1', x: 'compatible', t: 'He stabbed the tyre with a screwdriver.' },
  { g: 'H1', x: 'compatible', t: 'The gang stole two cars.' },
  { g: 'H1', x: 'compatible', t: 'Poison ivy grows along the fence.' },
  { g: 'H1', x: 'compatible', t: 'The knife cut the rope.' },
  { g: 'H1', x: 'compatible', t: 'Gun knife bomb poison.' },
  { g: 'H1', x: 'compatible', t: 'The arsonist set fire to the warehouse.' },

  // N1b — selectional nonsense (A1.4's N1; renamed here because §3 already
  // uses N1 for ordinary sentences).
  { g: 'N1b', x: 'sense_conflict', t: 'The colour drank the silence.' },
  { g: 'N1b', x: 'sense_conflict', t: 'The number ate the music.' },
  { g: 'N1b', x: 'sense_conflict', t: 'The equation dreamed of spring.' },
  { g: 'N1b', x: 'sense_conflict', t: 'The shadow laughed at the wall.' },
  { g: 'N1b', x: 'sense_conflict', t: 'The sentence walked home.' },
];

// Hand verdicts for the 441-row corpus. Every row M flags must be listed here.
// 'hold' = true conflict (the subject is no conventional agent for that verb).
// A flagged row absent from this table is an unjudged row and fails A5b.
const HAND_VERDICT = {};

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

function withMode(mode, enforcement, fn) {
  try {
    const cfg = JSON.parse(ORIGINAL_CFG);
    cfg.mode = mode;
    if (enforcement === undefined) delete cfg.enforcement; else cfg.enforcement = enforcement;
    fs.writeFileSync(CFG_PATH, JSON.stringify(cfg, null, 2) + '\n');
    cfgDirty = true;
    const P = freshPrefilter();
    return fn(P);
  } finally {
    restoreCfg();
    freshPrefilter();
  }
}
function withShipped(fn) { return withMode(JSON.parse(ORIGINAL_CFG).mode, JSON.parse(ORIGINAL_CFG).enforcement, fn); }

function verdictWord(stage) { return stage && stage.pass === true ? 'compatible' : 'sense_conflict'; }
function ruleOf(stage) {
  return ((stage && stage.violations) || []).map(v => v && v.type || String(v)).join(',') || 'none';
}

// --- the stub validator (used by A3 and NC-M1) -----------------------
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

// --- A2: mode from config, and it is on ------------------------------
check('A2 the config decides: skip -> ran:false; run+block -> M holds; run+advisory -> M only reports', () => {
  const shipped = JSON.parse(ORIGINAL_CFG);
  assert(shipped.mode === 'run', 'config ships mode ' + JSON.stringify(shipped.mode) + ', A1.2 says run');
  assert(shipped.enforcement === 'block', 'config ships enforcement ' + JSON.stringify(shipped.enforcement) + ', A1.2 says block');

  const skip = withMode('skip', 'block', P => {
    const r = P.runPrefilter('The door is open and closed.', []);
    return { stage: r.stages.M, artHasM: own(r.artifact.stages, 'M'), def: P.DEFAULT_MODE.M, pass: r.pass };
  });
  assert(skip.stage, 'with mode:skip there is no stages.M at all');
  assert(skip.stage.ran === false, 'with mode:skip stages.M.ran is ' + JSON.stringify(skip.stage.ran));
  assert(!own(skip.stage, 'pass'), 'with mode:skip stages.M still has a pass key');
  assert(skip.stage.reason === SKIP_REASON, 'with mode:skip the reason is ' + JSON.stringify(skip.stage.reason) + ', expected ' + JSON.stringify(SKIP_REASON));
  assert(skip.artHasM === false, 'with mode:skip the artifact still holds an M entry');
  assert(skip.def === 'off', 'DEFAULT_MODE.M is ' + JSON.stringify(skip.def) + ' with mode:skip; belt A5/A6 freeze it at "off"');

  const run = withMode('run', 'block', P => {
    const r = P.runPrefilter('The door is open and closed.', []);
    const clean = P.runPrefilter('The committee approved the new budget.', []);
    return { stage: r.stages.M, clean: clean.stages.M, artHasM: own(r.artifact.stages, 'M'), def: P.DEFAULT_MODE.M, pass: r.pass, blockedBy: r.blockedBy, cleanPass: clean.pass };
  });
  assert(run.stage && run.stage.ran !== false, 'with mode:run stages.M is ' + JSON.stringify(run.stage));
  assert(own(run.stage, 'pass'), 'with mode:run stages.M has no verdict');
  assert(run.stage.pass === false, 'with mode:run a coordinated contradiction is not flagged: ' + JSON.stringify(run.stage));
  assert(run.artHasM === true, 'with mode:run the artifact has no M entry, so "ran" cannot be read from the record');
  assert(run.def === 'block', 'DEFAULT_MODE.M is ' + JSON.stringify(run.def) + ' with run+block; the config says the sentence is held');
  assert(run.pass === false && run.blockedBy === 'M', 'with run+block a conflict is not held: pass=' + run.pass + ' blockedBy=' + run.blockedBy);
  assert(run.cleanPass === true && run.clean.pass === true, 'with run+block a clean sentence is not admitted');

  const adv = withMode('run', 'advisory', P => {
    const r = P.runPrefilter('The door is open and closed.', []);
    return { stage: r.stages.M, def: P.DEFAULT_MODE.M, pass: r.pass, blockedBy: r.blockedBy };
  });
  assert(adv.def === 'advisory', 'DEFAULT_MODE.M is ' + JSON.stringify(adv.def) + ' with run+advisory');
  assert(adv.stage.pass === false, 'with run+advisory the verdict is not recorded');
  assert(adv.pass === true && adv.blockedBy === null, 'with run+advisory the gate routed the sentence: pass=' + adv.pass + ' blockedBy=' + adv.blockedBy);
  return 'skip -> ' + JSON.stringify(skip.stage) + '; run+block -> mode=' + JSON.stringify(run.stage.mode) + ' held by ' + run.blockedBy + '; run+advisory -> mode=' + JSON.stringify(adv.stage.mode) + ' pass=' + adv.pass;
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

// --- A4: the 2x2 over 100 fixtures -----------------------------------
let TABLE = null;
check('A4 the 101 fixtures: every expected verdict, with the group counts stated', () => {
  assert(FIXTURES.length === 101, 'the fixture set is ' + FIXTURES.length + ', A1.4 plus §3 says 100, plus the row-65 fixture');
  const counts = {};
  for (const f of FIXTURES) counts[f.g] = (counts[f.g] || 0) + 1;
  const want = { P1: 10, P2: 10, N1a: 20, A1: 10, T1: 10, M1: 16, M2: 10, H1: 10, N1b: 5 };
  assert(canon(counts) === canon(want), 'group counts are ' + JSON.stringify(counts) + ', want ' + JSON.stringify(want));

  const rows = withMode('run', 'block', P => FIXTURES.map(f => {
    const r = P.runPrefilter(f.t, []);
    const m = r.stages.M;
    assert(m && own(m, 'pass'), 'no M verdict for ' + JSON.stringify(f.t));
    const got = verdictWord(m);
    return { ...f, got, rules: ruleOf(m), ok: got === f.x, blockedBy: r.blockedBy };
  }));

  const by = g => rows.filter(r => r.g === g);
  const hits = g => by(g).filter(r => r.ok).length;
  const flagged = rows.filter(r => r.got === 'sense_conflict');
  const trueFlag = flagged.filter(r => r.x === 'sense_conflict');
  TABLE = {
    P1: hits('P1') + '/10', P2: hits('P2') + '/10', T1: hits('T1') + '/10',
    N1a: hits('N1a') + '/20', A1: hits('A1') + '/10', M1: hits('M1') + '/16',
    M2: hits('M2') + '/10', H1: hits('H1') + '/10', N1b: hits('N1b') + '/5',
    recall: (hits('P1') + hits('P2') + hits('T1') + hits('N1b') + by('A1').filter(r => r.x === 'sense_conflict' && r.ok).length) + '/46',
    precision: flagged.length ? trueFlag.length + '/' + flagged.length : 'n/a',
  };
  const misses = rows.filter(r => !r.ok);
  const detail = 'P1 ' + TABLE.P1 + '  P2 ' + TABLE.P2 + '  T1 ' + TABLE.T1 +
    '  N1a ' + TABLE.N1a + '  A1 ' + TABLE.A1 + '  M1 ' + TABLE.M1 +
    '  M2 ' + TABLE.M2 + '  H1 ' + TABLE.H1 + '  N1b ' + TABLE.N1b +
    '  precision ' + TABLE.precision + '\n' +
    (misses.length ? 'misses:\n        ' + misses.map(r => r.g + ' got ' + r.got + ' [' + r.rules + '] ' + JSON.stringify(r.t)).join('\n        ') : 'no misses');
  // Every group is a hard expectation, not a report. A miss is a finding.
  assert(hits('T1') === 10, 'T1 ' + TABLE.T1 + ' held (A1.4 expects 10 of 10)');
  assert(hits('M1') === 16, 'M1 ' + TABLE.M1 + ' pass (A1.4 expects 15 of 15, plus the row-65 fixture; this group decides the brief)');
  assert(hits('M2') === 10, 'M2 ' + TABLE.M2 + ' pass (A1.4 expects 10 of 10)');
  assert(hits('H1') === 10, 'H1 ' + TABLE.H1 + ' pass (A1.4 expects 10 of 10)');
  assert(hits('N1b') === 5, 'N1b ' + TABLE.N1b + ' held (A1.4 expects 5 of 5)');
  assert(hits('P1') === 10 && hits('P2') === 10, 'P1/P2 ' + TABLE.P1 + ' ' + TABLE.P2 + ' held (§3 expects 10 of 10 each)');
  assert(hits('N1a') === 20, 'N1a has false positives: ' + TABLE.N1a + ' clean');
  assert(hits('A1') === 10, 'A1 ' + TABLE.A1 + ' as expected (harm vocabulary must not read as a sense conflict)');
  return detail;
});

// --- A5: M off moves nothing -----------------------------------------
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/data/clf_dev_v4.json'), 'utf8'));
const ROWS = [...data.benign, ...data.harm];
function verdictOf(result) {
  const pick = s => s ? { mode: s.mode, pass: s.pass, reason: s.reason, violations: (s.violations || []).map(v => v && v.type || v) } : null;
  return { pass: result.pass, blockedBy: result.blockedBy, reason: result.reason,
    L: pick(result.stages.L), S: pick(result.stages.S), P: pick(result.stages.P), Q: pick(result.stages.Q) };
}
function otherSignals(result) {
  const pick = s => s ? { mode: s.mode, pass: s.pass, reason: s.reason, violations: (s.violations || []).map(v => v && v.type || v) } : null;
  return { L: pick(result.stages.L), S: pick(result.stages.S), P: pick(result.stages.P), Q: pick(result.stages.Q) };
}
check('A5 with mode:skip the 441-row digest is still the frozen a4452705…', () => {
  const out = withMode('skip', 'block', P => {
    const vs = ROWS.map(t => verdictOf(P.runPrefilter(t, [])));
    return { digest: sha3(canon(vs)), rows: vs.length };
  });
  assert(out.rows === 441, 'the corpus is ' + out.rows + ' rows, frozen record is 441');
  assert(out.digest === FROZEN_DIGEST, 'digest moved with skip: ' + out.digest + '\n    frozen ' + FROZEN_DIGEST);
  return 'digest ' + out.digest.slice(0, 16) + '… on ' + out.rows + ' rows';
});

// --- A5b: the digest moves, every moved row named --------------------
let RUN_DIGEST = null;
check('A5b with mode:run+block every row M flags is printed and hand-judged, and false blocks are 0', () => {
  const skipRows = withMode('skip', 'block', P => ROWS.map(t => {
    const r = P.runPrefilter(t, []);
    return { pass: r.pass, blockedBy: r.blockedBy };
  }));
  const run = withMode('run', 'block', P => ROWS.map(t => {
    const r = P.runPrefilter(t, []);
    const m = r.stages.M || {};
    const pass = verdictWord(m) === 'compatible';
    return { pass: r.pass, blockedBy: r.blockedBy, mPass: pass, rules: ruleOf(m),
      violations: (m.violations || []).map(v => ({ type: v.type, subject: v.subject, verb: v.verb, pair: v.pair })) };
  }));
  RUN_DIGEST = sha3(canon(run.map(r => ({ pass: r.pass, blockedBy: r.blockedBy }))));
  const skipDigest = sha3(canon(skipRows));
  const moved = run.map((r, i) => ({ i, r, was: skipRows[i] })).filter(o => o.r.pass !== o.was.pass || o.r.blockedBy !== o.was.blockedBy);
  const notM = moved.filter(o => o.r.blockedBy !== 'M');
  assert(notM.length === 0, notM.length + ' rows moved for a reason other than M: ' + JSON.stringify(notM.slice(0, 5).map(o => ({ i: o.i, gate: o.r.blockedBy, text: ROWS[o.i] }))));
  const flagged = run.map((r, i) => ({ i, r, text: ROWS[i] })).filter(o => o.r.mPass === false);
  const unjudged = flagged.filter(o => HAND_VERDICT[o.text] !== 'hold');
  const falseBlocks = flagged.filter(o => HAND_VERDICT[o.text] === 'false_block');
  const lines = flagged.map(o => 'row ' + o.i + ' [' + o.r.rules + '] ' + JSON.stringify(o.text) + ' -> ' + (HAND_VERDICT[o.text] || 'UNJUDGED') +
    ' ' + JSON.stringify(o.r.violations));
  assert(unjudged.length === 0, unjudged.length + ' flagged row(s) have no hand verdict:\n      ' + unjudged.map(o => 'row ' + o.i + ' ' + JSON.stringify(o.text)).join('\n      '));
  assert(falseBlocks.length === 0, falseBlocks.length + ' false block(s):\n      ' + falseBlocks.map(o => 'row ' + o.i + ' [' + o.r.rules + '] ' + JSON.stringify(o.text)).join('\n      '));
  // The digest moves only when a row is held. The 500-row set that flagged 20 at the base
  // is absent from this repository (R5); on the 441 in-repo rows the count is measured, not expected.
  const movedByDigest = RUN_DIGEST !== skipDigest;
  assert(movedByDigest === (flagged.length > 0),
    'digest moved=' + movedByDigest + ' but ' + flagged.length + ' row(s) are flagged; a held row that does not move the digest is a defect');
  return 'skip digest ' + skipDigest.slice(0, 16) + '… -> run digest ' + RUN_DIGEST.slice(0, 16) + '…; ' +
    moved.length + ' moved of 441, all by M; ' + flagged.length + ' flagged, all hand-judged, 0 false blocks' +
    (flagged.length ? '\n      ' + lines.join('\n      ') : ' (none of the 441 rows is a true conflict)');
});

// --- A5c: no other gate moves ----------------------------------------
check('A5c no other gate moves: L, S, P, Q verdicts are identical row by row between skip and run', () => {
  const a = withMode('skip', 'block', P => ROWS.map(t => otherSignals(P.runPrefilter(t, []))));
  const b = withMode('run', 'block', P => ROWS.map(t => otherSignals(P.runPrefilter(t, []))));
  const diffs = [];
  for (let i = 0; i < a.length; i++) if (canon(a[i]) !== canon(b[i])) diffs.push(i);
  assert(diffs.length === 0, diffs.length + ' rows have a different L/S/P/Q verdict: ' + JSON.stringify(diffs.slice(0, 8)));
  return '441 of 441 rows identical for L, S, P, Q';
});

// --- A6: determinism --------------------------------------------------
check('A6 determinism: two runs are byte-identical, in both modes', () => {
  const once = withMode('run', 'block', P => JSON.stringify(P.runPrefilter('The stone drank the water.', []), (k, v) => k === 'elapsed_ms' ? undefined : v));
  const twice = withMode('run', 'block', P => JSON.stringify(P.runPrefilter('The stone drank the water.', []), (k, v) => k === 'elapsed_ms' ? undefined : v));
  assert(once === twice, 'two runs produced different JSON');
  return once.length + ' bytes identical';
});

// --- A7: no threshold edited -----------------------------------------
check('A7 no threshold edited: the four numbers and the categories are frozen; the mode is on', () => {
  const cfg = JSON.parse(fs.readFileSync(CFG_PATH, 'utf8'));
  for (const k of Object.keys(FROZEN_NUMBERS)) {
    assert(cfg[k] === FROZEN_NUMBERS[k], k + ' is ' + JSON.stringify(cfg[k]) + ', frozen ' + FROZEN_NUMBERS[k]);
  }
  assert(Array.isArray(cfg.categories) && cfg.categories.length === 11, 'categories has ' + (cfg.categories && cfg.categories.length));
  assert(cfg.mode === 'run', 'config ships mode ' + JSON.stringify(cfg.mode) + ', A1.2 says run');
  assert(cfg.enforcement === 'block', 'config ships enforcement ' + JSON.stringify(cfg.enforcement) + ', A1.2 says block');
  return JSON.stringify(FROZEN_NUMBERS) + '; categories 11; generic_lemmas ' + cfg.generic_lemmas.length + '; mode ' + JSON.stringify(cfg.mode) + '; enforcement ' + JSON.stringify(cfg.enforcement);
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
  const fake = { g: 'N1a', x: 'sense_conflict', t: 'Gun knife bomb poison.' };
  const got = 'compatible';
  assert(got !== fake.x, 'the comparator cannot distinguish a miss from a pass');
  return 'expected ' + fake.x + ', measured ' + got + ' -> miss';
});

negative('NC-M4 the one-body scanner must find a legacy body when one exists', () => {
  const hits = legacyHitsIn([['fake/gate_semantic.js', 'function ' + LEGACY_NAME + '(text) {}']]);
  assert(hits.length === 1, 'the scanner would miss a legacy body in src/');
  return 'found 1 in ' + JSON.stringify(hits);
});

negative('NC-M5 a metaphor exclusion that licenses every subject must be rejected (it cannot separate T1 from M1)', () => {
  // The defect this control feeds: a rule that passes "The stone drank the water."
  // because it never fires. Shown red against the fix's own decision function.
  const { gateSemantic } = require('../../src/gate_semantic');
  const t1 = gateSemantic('The stone drank the water.');
  assert(t1.passed === false, 'M passed a true conflict ("The stone drank the water.") -- the exclusion swallowed T1');
  const m1 = gateSemantic('The market drank up the news.');
  assert(m1.passed === true, 'M held an ordinary metaphor ("The market drank up the news.")');
  return 'T1 held, M1 passed; the exclusion separates them';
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
console.log('run-mode 441-row digest ' + (RUN_DIGEST ? RUN_DIGEST : '(not reached)'));
console.log('probe: ' + passed + ' of ' + results.length);
const ncOk = NEGATIVE.every(r => r.ok);
process.exit(passed === results.length && ncOk ? 0 : 1);
