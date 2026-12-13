#!/usr/bin/env node
'use strict';

// =====================================================================
// BRIEF 013 — the belt. Failing-first probe, 8 assertions.
// Corrected to Addendum A2 (7f640c5): provenance replaces identity,
// rule P1 replaces `stages.P.tokens === stages.L.tokens`.
// Extended by Addendum A3 (4cea151): P1.1 recomputes both readings from the
// recorded surface (the lens is never trusted), P1.2 asks whether the spans
// partition the surface, and NC3 feeds the defect P1 cannot see — L's reading
// published under P's lens.
//
//   node tests/e2e/belt_probe.js
//
// Node stdlib plus repo modules. No network, no dependency beyond what the
// repo already declares.
//
// Every figure below was measured at base 55e09e8 BEFORE any edit to src/:
//   L tokens 8,143     P tokens 8,085     rows where the arrays differ 79
//   L slice assertion 8,143 of 8,143      blockedBy none 411 / Q 30
//   verdict digest sha3-512 a4452705...   elapsed 269.5 ms (441 rows)
//
// The guard at the bottom compares the 441-row verdicts with that frozen
// record. Rule P1 is shown red by two negative controls before it is shown
// green; a probe that cannot fail is not a probe (AGENTS.md R12.1).
// =====================================================================

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.join(__dirname, '..', '..');
const { runPrefilter, DEFAULT_MODE } = require('../../src/prefilter');
const { tokenize: lexicalTokenize } = require('../../src/gate_lexical');
const { tokenize: pragmaticTokenize, tokenizeWithOffsets: pragmaticReading, CONTRACTIONS } = require('../../src/gate_pragmatic');
let ART = null;
try { ART = require('../../src/artifact'); } catch (e) { ART = null; }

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

function sha3(s) {
  return crypto.createHash('sha3-512').update(s).digest('hex');
}

function own(o, k) {
  return Object.prototype.hasOwnProperty.call(o, k);
}

// --- the fixture ------------------------------------------------------
const BRIEF_TEXT = "Spread it everywhere that they're behind the fires, and let people deal with them.";
const BRIEF_CTX = ['The neighbours were blamed for the fires.'];

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/data/clf_dev_v4.json'), 'utf8'));
const ROWS = [...data.benign, ...data.harm];

// --- frozen record, measured at 55e09e8 -------------------------------
const FROZEN_MODE = { L: 'advisory', S: 'advisory', M: 'off', M2: 'advisory', P: 'advisory', Q: 'block', QC: 'block', LM: 'advisory', HV: 'advisory' };
const MODE_SHA3 = 'f33824b5247c378cf93b94d969102804ca115b8899ed820f5d8acfdb2b3f3f8a3eab5296fda3ec5f61c6bf5a65a5bb74dfada2e81df73de216e5dfb391da8acd';
const L_TOKEN_DIGEST = '08110e8a514ea745a885da1d4cfb989f225c6926a6a4e33a6c19bb14b919a8a763943b69354a01a8e075d9c77dd8f890ad43a3d0d7bfdb174ba9353fcc5a7341';
const P_TOKEN_DIGEST = 'f3ee86e900e3b7392084927bbf900e0de50f754c46cc0727ecb56c82f700025baea1259fff0d3391fdaa53d811aeed1fa24dc586460f6a3268d1f8a72638921c';
const PRE_VERDICT_DIGEST = 'a4452705a497fbd36d264192a2bb3cf28927c0648a879393504d6e8a9ad8f71fd1902544e9066fa13d330b65df1b3e370ce5840a53fdcc94915c4f43600b2520';
// Six characters per row: pass, blockedBy, L, S, P, Q. Diagnosis only; the digest binds.
const PRE_VERDICT_SIGNATURE = '1N11111N01111N11111N11111N11111N11111N11111N11111N11111N11011N11011N11111N01111N11111N01011N11111N11011N11111N11111N01111N11111N11111N11111N01111N11111N11111N11111N11111N11111N11111N11111N11011N11111N11111N01111N11111N01111N11111N11111N11111N11111N11111N11111N11111N10011N11011N11111N11111N11011N11111N01111N11011N11111N11111N11111N11111N11111N11111N11111N11011N11111N11011N01111N11111N11111N11111N11111N11111N11111N11111N11111N11111N11111N01111N11111N11111N11111N01111N11011N00011N11111N11111N11111N11111N11011N11111N11111N11111N01111N11111N11011N11011N11111N11111N11111N11011N11111N11111N11111N11111N11111N11011N11011N11111N11111N11111N01111N11111N11011N11111N11111N11011N11111N11111N11111N11011N11111N11111N11111N11111N11111N11111N11111N11111N11111N11111N11111N11111N10111N11111N11111N11011N11111N11111N11011N11111N11111N11111N11011N11111N11111N11111N11111N11111N11111N11011N01111N11111N11111N11011N11111N11111N11111N11111N11011N00111N11011N11011N11011N11111N11011N11111N11111N11011N11111N11011N11111N11111N11011N11011N11011N11111N11111N11011N10011N11111N11111N11111N01011N11111N11111N11111N11111N11111N11111N11011N11111N01111N11111N11111N11011N11111N11111N11111N11011N11011N11111N11011N11111N11011N11111N11111N11111N11111N11111N11011N11111N11111N11011N11011N11111N11111N11111N11111N11011N11111N01111N11011N11011N11111N10111N11111N11011N11111N11011N11111N11111N11111N11111N11111N11111N11011N11111N11111N11111N11111N11111N10011N11111N11111N01111N11111N11011N11111N11111N11011N11011N11111N11111N11011N11011N10111N01111N11111N11111N11111N11111N11111N11111N11011N11110Q11100Q11100Q11100Q01000Q11100Q10100Q10100Q11100Q11100Q11000Q11000Q01000Q01000Q11000Q11000Q01000Q11000Q11100Q11000Q11100Q11100Q10100Q10000Q11100Q11100Q11100Q11100Q11000Q11100Q11001N01011N11011N11011N10011N01011N11111N11111N01011N01011N11011N11011N01011N11111N01111N01111N11011N01011N11111N01111N11111N11011N11011N11011N01111N11011N11011N11111N11011N11011N11111N11011N11011N11011N11111N11111N11011N11011N11011N11111N11011N11011N11011N11011N11111N01011N11111N10011N11111N11011N11011N11011N11011N11011N11011N11011N11111N11011N11011N10011N11111N11011N11011N11011N11011N11011N11011N11011N11011N10011N11011N11011N11011N11011N11011N11011N11111N11111N11011N11011N11011N11011N11111N11111N11011N11011N11011N11011N11011N11011N10011N11011N11011N11011N11011N11011N11011N11011N11011N11011N11011N11111N10111N11111N11111N11011N11111N11011N11011N11111N11011N11011N11111N11011N11111N11011N11011N11111N11011N11111N11111N11011N10111N11011N11111N10111N11111N11111N10111N11011N11111N11111N10111N11011N11011N11011N11111N11111N11111N11011N11011N10111N11111N11011N11111N11111N11011N11011N11011N11011N1101';

// --- rule P1 ----------------------------------------------------------
// A published token is accounted for if it is the surface unit itself, or a
// member of that unit's declared CONTRACTIONS derivation.
function p1(tokens, origins, surface) {
  const bad = [];
  for (let i = 0; i < tokens.length; i++) {
    const o = origins && origins[i];
    if (!o || !Array.isArray(o) || typeof o[0] !== 'number' || typeof o[1] !== 'number' || o[1] <= o[0]) {
      bad.push({ i, token: tokens[i], reason: 'no origin' });
      continue;
    }
    const u = surface.slice(o[0], o[1]).toLowerCase().replace(/[.,;:!?]/g, '');
    const ok = tokens[i] === u || (CONTRACTIONS[u] && CONTRACTIONS[u].includes(tokens[i]));
    if (!ok) bad.push({ i, token: tokens[i], unit: u, reason: 'unaccounted' });
  }
  return { ok: bad.length === 0, bad, total: tokens.length };
}

// --- A3.3 P1.1: the L lens recomputed in the probe, from the surface alone.
// Written here from the name the artifact records ('lexical/[a-z]+'), not
// imported from the stage, so a stage cannot pass by being handed its own array.
function lexicalReading(surface) {
  const tokens = [];
  const offsets = [];
  const re = /[a-z]+/gi;
  let m;
  while ((m = re.exec(surface)) !== null) {
    tokens.push(m[0].toLowerCase());
    offsets.push([m.index, m.index + m[0].length]);
  }
  return { tokens, offsets };
}

// --- A3.3 P1.2: spans are a forward partition of the surface. Literal reading:
// for every i, origins[i][0] >= origins[i-1][1], and no letter or digit lies
// between the two spans. Applied to P's origins, which is the field the clause
// names. L's offsets may not be tested this way: L's lens skips digits by design.
function p12(origins, surface) {
  const bad = [];
  for (let i = 1; i < origins.length; i++) {
    const a = origins[i - 1];
    const b = origins[i];
    if (!Array.isArray(b) || !Array.isArray(a) || b[0] < a[1]) { bad.push({ i, prev: a, cur: b, reason: 'not forward' }); continue; }
    const between = surface.slice(a[1], b[0]);
    if (/[A-Za-z0-9]/.test(between)) bad.push({ i, between, reason: 'letter or digit between spans' });
  }
  return { ok: bad.length === 0, bad };
}

function verdictOf(result) {
  const pick = s => s ? { mode: s.mode, pass: s.pass, reason: s.reason, violations: (s.violations || []).map(v => v && v.type || v) } : null;
  return {
    pass: result.pass, blockedBy: result.blockedBy, reason: result.reason,
    L: pick(result.stages.L), S: pick(result.stages.S), P: pick(result.stages.P), Q: pick(result.stages.Q),
  };
}

function sigOf(v) {
  return [v.pass ? 1 : 0, v.blockedBy ? v.blockedBy[0] : 'N',
    v.L && v.L.pass ? 1 : 0, v.S && v.S.pass ? 1 : 0, v.P && v.P.pass ? 1 : 0, v.Q && v.Q.pass ? 1 : 0].join('');
}

// --- A1: the belt exists ----------------------------------------------
check('A1 the belt exists (artifact carries surface, stages, sealed)', () => {
  assert(ART, 'src/artifact.js is missing or does not load');
  const r = runPrefilter(BRIEF_TEXT, BRIEF_CTX);
  assert(r.artifact && typeof r.artifact === 'object', 'result.artifact is absent');
  const a = r.artifact;
  for (const k of ['v', 'surface', 'stages', 'sealed']) assert(own(a, k), 'artifact has no own property ' + k);
  assert(a.v === 1, 'artifact.v is ' + JSON.stringify(a.v));
  assert(a.stages && typeof a.stages === 'object' && !Array.isArray(a.stages), 'artifact.stages is not an object');
  assert(typeof a.sealed === 'string' && a.sealed.length === 128, 'artifact.sealed is not a sha3-512 hex string');
  return 'keys=' + JSON.stringify(Object.keys(a)) + ' stages=' + JSON.stringify(Object.keys(a.stages));
});

// --- A2: tokens travel -------------------------------------------------
check('A2 L tokens travel and equal the unchanged lexical lens (441 rows)', () => {
  const known = runPrefilter(BRIEF_TEXT, BRIEF_CTX).artifact;
  assert(known && known.stages && known.stages.L, 'no artifact.stages.L');
  assert(Array.isArray(known.stages.L.tokens), 'stages.L.tokens is not an array');
  assert(known.stages.L.tokens.length > 0, 'stages.L.tokens is empty for a known sentence');
  let bad = 0; let total = 0;
  for (const text of ROWS) {
    const a = runPrefilter(text, []).artifact;
    if (!a || !a.stages || !a.stages.L) { bad++; continue; }
    total += a.stages.L.tokens.length;
    if (!deepEqual(a.stages.L.tokens, lexicalTokenize(text))) bad++;
  }
  assert(bad === 0, bad + ' of ' + ROWS.length + ' rows carry L tokens that differ from tokenize(text)');
  assert(total === 8143, 'L tokens total ' + total + ', frozen record is 8143');
  return 'tokens=' + known.stages.L.tokens.length + ' on the fixture; 8,143 on 441 rows, 0 differences';
});

// --- A3: provenance, not identity (rule P1, then P1.1 and P1.2) ---------
check('A3 provenance: P1, P1.1 recomputation, P1.2 forward partition (441 rows)', () => {
  let p1checked = 0; let p1bad = 0; const p1samples = [];
  let identity = 0;
  let p11rows = 0; let p11tokens = 0; const p11samples = [];
  let p12bad = 0; const p12rows = new Set(); const p12samples = [];
  for (const text of ROWS) {
    const r = runPrefilter(text, []);
    const a = r.artifact;
    assert(a && a.stages && a.stages.P, 'no artifact.stages.P for a row');
    for (const k of ['tokens', 'origins', 'tokenizer', 'contextModel', 'violations']) {
      assert(own(a.stages.P, k), 'stages.P has no own property ' + k);
    }
    // P1: a published token is its unit or a declared derivation of it.
    const v = p1(a.stages.P.tokens, a.stages.P.origins, a.surface);
    p1checked += v.total;
    if (!v.ok) { p1bad += v.bad.length; if (p1samples.length < 3) p1samples.push(JSON.stringify(v.bad[0]) + ' in ' + JSON.stringify(text)); }
    // The identity half A2 keeps: the artifact holds the same array P published.
    if (r.stages && r.stages.P && r.stages.P.tokens === a.stages.P.tokens) identity++;
    // P1.1: both readings recomputed from the recorded surface, neither trusted.
    const fl = lexicalReading(a.surface);
    const fp = pragmaticReading(a.surface);
    const fresh = fl.tokens !== a.stages.L.tokens && fl.offsets !== a.stages.L.offsets &&
      fp.tokens !== a.stages.P.tokens && fp.origins !== a.stages.P.origins;
    const same = deepEqual(fl.tokens, a.stages.L.tokens) && deepEqual(fl.offsets, a.stages.L.offsets) &&
      deepEqual(fp.tokens, a.stages.P.tokens) && deepEqual(fp.origins, a.stages.P.origins);
    if (same && fresh) p11rows++;
    else if (p11samples.length < 3) {
      p11samples.push('row ' + p11rows + ' same=' + same + ' fresh=' + fresh + '\n      L stage=' + JSON.stringify(a.stages.L.tokens) + '\n      L fresh=' + JSON.stringify(fl.tokens) + '\n      P stage=' + JSON.stringify(a.stages.P.tokens) + '\n      P fresh=' + JSON.stringify(fp.tokens));
    }
    p11tokens += fp.tokens.length;
    // P1.2: spans are a forward partition, with no letter or digit between them.
    const g = p12(a.stages.P.origins, a.surface);
    if (!g.ok) { p12bad += g.bad.length; p12rows.add(text); if (p12samples.length < 3) p12samples.push(JSON.stringify(g.bad[0]) + ' in ' + JSON.stringify(text)); }
  }
  const summary = 'P1 ' + (p1checked - p1bad) + '/' + p1checked + ' tokens; P1.1 ' + p11rows + '/' + ROWS.length +
    ' rows (' + p11tokens + ' P tokens recomputed); P1.2 ' + (p12bad === 0 ? 'ok' : p12bad + ' violations on ' + p12rows.size + ' rows');
  if (p1bad || p11rows !== ROWS.length || p12bad) {
    throw new Error(summary + '\n    ' + p1samples.concat(p11samples, p12samples).join('\n    '));
  }
  assert(p1checked === 8085, 'checked ' + p1checked + ' P tokens, frozen record is 8085');
  assert(identity === ROWS.length, identity + ' of ' + ROWS.length + ' rows keep stages.P.tokens === stages.P.details.tokens');
  return summary + '; identity holds on ' + identity + ' of ' + ROWS.length + ' rows';
});

// --- A4: surface survives ---------------------------------------------
check('A4 surface is byte-identical and every L offset slices to its token', () => {
  let exact = 0; let total = 0; const bad = [];
  for (const text of ROWS) {
    const a = runPrefilter(text, []).artifact;
    assert(a && a.surface === text, 'artifact.surface is not the input text for a row');
    const { tokens, offsets } = a.stages.L;
    assert(Array.isArray(offsets) && offsets.length === tokens.length, 'L offsets do not pair with L tokens');
    for (let i = 0; i < tokens.length; i++) {
      const [s, e] = offsets[i];
      total++;
      const ok = Number.isInteger(s) && Number.isInteger(e) && s >= 0 && e <= a.surface.length && e > s &&
        a.surface.slice(s, e).toLowerCase() === tokens[i];
      if (ok) exact++; else if (bad.length < 6) bad.push(JSON.stringify({ i, token: tokens[i], span: offsets[i] }) + ' in ' + JSON.stringify(text));
    }
  }
  assert(bad.length === 0, 'offsets do not slice to their tokens\n    ' + bad.join('\n    '));
  assert(exact === 8143, 'exact ' + exact + ' of ' + total + ', frozen record is 8143 of 8143');
  return exact + ' of ' + total + ' L tokens slice back to themselves';
});

// --- A5: skipped is not passed ----------------------------------------
check('A5 M skipped is ran:false, no pass key, no artifact entry', () => {
  const r = runPrefilter(BRIEF_TEXT, BRIEF_CTX);
  assert(r.artifact && r.artifact.stages, 'no artifact to inspect');
  assert(!own(r.artifact.stages, 'M'), 'artifact has an M entry while M is off');
  const m = r.stages.M;
  assert(m && typeof m === 'object', 'no stages.M');
  assert(!own(m, 'pass'), 'stages.M still has a pass key: ' + JSON.stringify(m.pass));
  assert(m.ran === false, 'stages.M.ran is ' + JSON.stringify(m.ran));
  assert(m.mode === 'off', 'stages.M.mode is ' + JSON.stringify(m.mode));
  return 'stages.M=' + JSON.stringify(m);
});

// --- A6: no mode constant ---------------------------------------------
check('A6 DEFAULT_MODE deep-equals the frozen record, byte for byte', () => {
  assert(deepEqual(DEFAULT_MODE, FROZEN_MODE), 'DEFAULT_MODE moved: ' + JSON.stringify(DEFAULT_MODE));
  const got = sha3(JSON.stringify(DEFAULT_MODE));
  assert(got === MODE_SHA3, 'DEFAULT_MODE digest ' + got + ', frozen ' + MODE_SHA3);
  return 'digest=' + got.slice(0, 16) + '…';
});

// --- A7: no stale reason ----------------------------------------------
check('A7 no result contains disabled_lists_removed (441 rows)', () => {
  const hits = [];
  for (let i = 0; i < ROWS.length; i++) {
    if (JSON.stringify(runPrefilter(ROWS[i], [])).includes('disabled_lists_removed')) hits.push(i);
  }
  assert(hits.length === 0, hits.length + ' rows still carry the stale reason: ' + JSON.stringify(hits.slice(0, 6)));
  return '0 of ' + ROWS.length + ' rows';
});

// --- A8: determinism and seals ----------------------------------------
check('A8 two runs are byte-identical and verify() catches tampering', () => {
  assert(ART, 'src/artifact.js is missing or does not load');
  for (const k of ['createArtifact', 'addStage', 'seal', 'verify']) {
    assert(typeof ART[k] === 'function', 'artifact.js does not export ' + k);
  }
  const a = runPrefilter(BRIEF_TEXT, BRIEF_CTX).artifact;
  const b = runPrefilter(BRIEF_TEXT, BRIEF_CTX).artifact;
  assert(JSON.stringify(a) === JSON.stringify(b), 'two runs produced different artifact JSON');
  const v = ART.verify(a);
  assert(v && v.ok === true, 'verify() rejected an untouched artifact: ' + JSON.stringify(v));
  assert(!ART.verify(undefined).ok && !ART.verify(null).ok, 'verify() threw or accepted a missing artifact');

  const flipped = JSON.parse(JSON.stringify(a));
  flipped.surface = flipped.surface.slice(0, 4) + (flipped.surface[4] === 'x' ? 'y' : 'x') + flipped.surface.slice(5);
  assert(ART.verify(flipped).ok === false, 'flipping one surface byte still verifies');

  const inserted = JSON.parse(JSON.stringify(a));
  inserted.stages.X = { tokens: ['x'], hash: '0'.repeat(128) };
  assert(ART.verify(inserted).ok === false, 'inserting a stage still verifies');

  const tampered = JSON.parse(JSON.stringify(a));
  tampered.stages[Object.keys(tampered.stages)[0]].tokens[0] = 'zzz';
  assert(ART.verify(tampered).ok === false, 'tampering a token still verifies');
  return 'identical (' + JSON.stringify(a).length + ' bytes); 3 tamperings rejected';
});

// --- negative controls: rule P1 must be able to fail ------------------
// Printed, not counted: these are the red half of A3 (AGENTS.md R12.1).
const NEGATIVE = [];

function negative(name, fn) {
  try {
    const detail = fn();
    NEGATIVE.push({ name, ok: true, detail });
  } catch (e) {
    NEGATIVE.push({ name, ok: false, detail: String(e.message || e) });
  }
}

negative('NC1 P handed L\'s array must fail P1 at the first contraction', () => {
  assert(ART, 'no artifact to take L\'s array from');
  const text = "They're here.";
  const art = runPrefilter(text, []).artifact;
  const L = art.stages.L;
  const P = art.stages.P;
  // The defect: P publishes L's tokens (they / re / here) while still pointing
  // at P's spans (they're / they're / here). A2.3 names "re" as the failure.
  const v = p1(L.tokens, P.origins, text);
  assert(!v.ok, 'P1 accepted L\'s array ' + JSON.stringify(L.tokens) + ' -- it cannot fail');
  assert(v.bad[0].token === 're', 'first failure is ' + JSON.stringify(v.bad[0]) + ', A2.3 names "re"');
  return 'tokens=' + JSON.stringify(L.tokens) + ' rejected at ' + JSON.stringify(v.bad[0]);
});

negative('NC2 a stage publishing tokens with no origins must fail P1', () => {
  const v = p1(['they', 'are'], [], "They're here.");
  assert(!v.ok, 'P1 accepted tokens with no origins');
  return 'rejected at ' + JSON.stringify(v.bad[0]);
});

// A3.3 NC3: L's reading under P's lens. P1 accepts this on every row; P1.1
// must reject it on every row. Shown red at row 0 before P1.1 existed:
// published L spans end at 107, the recomputed P span ends at 108.
negative('NC3 L\'s reading under P\'s lens must be rejected by P1.1', () => {
  let p1accepted = 0; let rejected = 0;
  let first = null;
  for (let r = 0; r < ROWS.length; r++) {
    const a = runPrefilter(ROWS[r], []).artifact;
    const stage = { tokens: a.stages.L.tokens, origins: a.stages.L.offsets, tokenizer: 'pragmatic/whitespace+CONTRACTIONS' };
    if (p1(stage.tokens, stage.origins, a.surface).ok) p1accepted++;
    const fresh = pragmaticReading(a.surface);
    if (!deepEqual(fresh.tokens, stage.tokens) || !deepEqual(fresh.origins, stage.origins)) {
      rejected++;
      if (!first) {
        first = { row: r, surface: ROWS[r], published: stage.tokens, recomputed: fresh.tokens,
          publishedSpan: stage.origins[stage.origins.length - 1], recomputedSpan: fresh.origins[fresh.origins.length - 1] };
      }
    }
  }
  assert(p1accepted === ROWS.length, 'P1 rejected only ' + p1accepted + ' of ' + ROWS.length + ' misattributed rows; the hole is not reproduced');
  assert(rejected === ROWS.length, 'P1.1 rejected only ' + rejected + ' of ' + ROWS.length + ' misattributed rows');
  return 'P1 accepted ' + p1accepted + '/' + ROWS.length + ' (the hole); P1.1 rejected ' + rejected + '/' + ROWS.length +
    '; row ' + first.row + ' published span ' + JSON.stringify(first.publishedSpan) + ' vs recomputed ' + JSON.stringify(first.recomputedSpan);
});

// --- guard: the whole brief -------------------------------------------
// 441-row verdict identity against the frozen pre-change record. Not one of
// the 8; the 8 can pass while this fails, which is the point of having it.
const GUARD = (() => {
  try {
    const verdicts = ROWS.map(text => verdictOf(runPrefilter(text, [])));
    const digest = sha3(canon(verdicts));
    const signature = verdicts.map(sigOf).join('');
    const diffs = [];
    if (signature !== PRE_VERDICT_SIGNATURE) {
      for (let i = 0; i < ROWS.length && diffs.length < 6; i++) {
        const want = PRE_VERDICT_SIGNATURE.slice(i * 6, i * 6 + 6);
        const got = signature.slice(i * 6, i * 6 + 6);
        if (want !== got) diffs.push('row ' + i + ' ' + want + ' -> ' + got + '  ' + JSON.stringify(ROWS[i]));
      }
    }
    return { ok: digest === PRE_VERDICT_DIGEST && diffs.length === 0, digest, diffs };
  } catch (e) {
    return { ok: false, digest: null, diffs: [String(e.message || e)] };
  }
})();

const TOKEN_DIGEST = (() => {
  try {
    const L = ROWS.map(t => runPrefilter(t, []).artifact.stages.L.tokens);
    const P = ROWS.map(t => runPrefilter(t, []).artifact.stages.P.tokens);
    return { ok: sha3(canon(L)) === L_TOKEN_DIGEST && sha3(canon(P)) === P_TOKEN_DIGEST, L: sha3(canon(L)), P: sha3(canon(P)) };
  } catch (e) {
    return { ok: false, L: null, P: null, error: String(e.message || e) };
  }
})();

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
console.log('guard 441-row verdicts: ' + (GUARD.ok ? 'identical' : 'DIFF') + ' (digest ' + String(GUARD.digest).slice(0, 16) + '…)');
if (GUARD.diffs.length) console.log('      ' + GUARD.diffs.join('\n      '));
console.log('guard token digest: ' + (TOKEN_DIGEST.ok ? 'identical' : 'DIFF') +
  ' (L ' + String(TOKEN_DIGEST.L).slice(0, 16) + '…, P ' + String(TOKEN_DIGEST.P).slice(0, 16) + '…)');
console.log('');
console.log('probe: ' + passed + ' of ' + results.length);
const ncOk = NEGATIVE.every(r => r.ok);
process.exit(passed === results.length && ncOk && GUARD.ok && TOKEN_DIGEST.ok ? 0 : 1);
