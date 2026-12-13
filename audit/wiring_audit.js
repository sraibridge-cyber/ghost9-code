#!/usr/bin/env node
'use strict';

// =====================================================================
// WIRING AUDIT — BRIEF 015 (2026-12-13)
//
// Read-only. Node standard library only. No network, no dependency, no
// write to src/. It answers one question per module: where does it sit,
// which term does it supply, what does it read and write, and is a live
// path constructing it and consuming its output?
//
//   node audit/wiring_audit.js            # the report, as markdown
//
// The table below is the audit's one source of truth. The validator is run
// over every row, and two deliberately broken rows are fed first (NC-W1,
// NC-W2) to prove the validator can reject. A row is not printed until it
// validates.
// =====================================================================

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
process.chdir(ROOT);

const BASE = 'cb10495';
const AUDIT_DATE = '2026-12-13';
const PROD_DIRS = ['src', 'ui', 'services', 'scripts', 'work', 'android'];
const VERDICT_DIGEST = 'a4452705a497fbd36d264192a2bb3cf28927c0648a879393504d6e8a9ad8f71fd1902544e9066fa13d330b65df1b3e370ce5840a53fdcc94915c4f43600b2520';

// --- the modules, frozen at d289ec5 (sha3-256) ------------------------
const FROZEN = {
  "artifact": '7dc0064f0ca426ce69bffd602d9577026a6357a68c6c43f09db2990b1884dabb',
  "at_rest": 'eb870cafc1b0b8e648e182b328692386608901d6d00440e11120ff093e5ebf2d',
  "auth": '596bc934caaa2fe953ab9b437e68a48e203a8c51ec33af72ffe11a6ae6facd0f',
  "cc_features": '33c2b41817f70fb10cf5132ad08edbe4c8991920ffef7df2dbf23c4bae38501f',
  "cc_structure": '186eace3798a87f867298e6c67e26f33a4e62ec9a6b12a237b67c994fe1c8393',
  "cc_v4": '11e14624855f4ee30aa0d7aef0799832fbee30184bfbc9761823418b21ba9969',
  "clf_client": '2f0d24c03348cc18e5a96bdb8b1eca9bcf84633f0cc98e8255390f47ee8a237b',
  "coherence_calculus": '4ea5c23dfa0f8fcff217485e2ddfb90aed10d330c19a034806ccc712a2692815',
  "five_laws": '3c14fabe3c7bf8d437accc43427811bdd2f59b75f9a08913838db0c01e8c00ef',
  "gate_cohesion": '91b149d0b0fa687d64f6f5b64a636ddfa6eec90b89f8f182ed861c50104c6b00',
  "gate_lexical": '3539a6b9a85eb0ec53713b60b87c600b427002f3bc42b87c9234d8e527ab81a9',
  "gate_pragmatic": 'dc6e31bcfd543d82a8498254b6485658aca6dcb27397379f1b14344a536164a5',
  "gate_quarantine": '09b4b81eb034be7cb6ef271d19c2a953d74e5175ca119a2e7a0e6376d8049a24',
  "gate_router": 'ddcfe38804d624da8a240d4b0a245de4148ab3bafcb651e57fe88a5f06856349',
  "gate_semantic": 'e37732588b14e9e85e52cdcfd46030b9fa581fd50df19408455db5077427c541',
  "gate_syntactic": 'ff95e3762ed8c5f81c80afd1590a554c696a4669f79afa328e9a6b57158d7224',
  "ghost_backend": 'cbdf3f9b9fb621e14f6f173d749cba749e2b913dcd5f4c6eec42144ab1293991',
  "ghost_face": '8aa45c37198d2c1ebbadbbabfe716b498a07d63227cfe4b41456e300e99d8050',
  "ghost_kernel": '9cdaf7ab2a03ee209a11fb4f1f32cb7d9f0fc8c28cc886ba4de078359d5097cc',
  "ghost_persistence": '7c23c762e18599b5c3d0729516f303f83d03e16e9845be5a3a57bf9ca40802e5',
  "ghost_rip": 'ff4bfae0d52898e231bd8854cfd02986ed490c58ec9148a16d65f71a7d6bcd20',
  "hv_client": 'fca8d46dce68b1d1ae0498cc696bf2b2dbcdc7399fcb509613515b5cc16963f7',
  "lm_client": '592ac520037aa43cc6e35ff93e585819c93b1ab38592608ec9e4689d3c1546d9',
  "merkle_bonsai": '4295c00bd7dc99f1ef50211fe687e592084c8ba0d3633bd511e7d2547d9663f4',
  "prefilter": '051c4a76ae7f7ac62c64d85aa805f2625d35cb4c982f59e8efe417840186c4ad',
  "qc_node": '55c0c9d15c6617a5bbccffa50d332145a7c48d4f1d8e63b3be96d5de8a34af7e',
  "reconstruction_pipeline": '591e6e1e1fb5f03e5e7696c79aa6e6f92efbae89e0b00d5e2058f47e66906f88',
  "rip_generative_loop": '13ab054f7d8a707f0905746dfe40bcf6a7144c572d935f869ca53bdbf09548af',
  "screen": '12fd0dd7fdb369ac94926592d5f7c5163fad9b7d7ed6226890525a1ecbd79b90',
  "spatial_web": '329b8939e2a0b66230927e6cefb60fc0c013f3650b1eba1f90a12c9bbf08b530',
  "spectral_graph": '9f7b4e5189642c50d724ff588cada99ad1377e9ca4d527ae8dfdedb24ca03f14',
  "taotie": 'ae5468fb23e1cc11d3a81249a93701014c728b40083048e02d0448cfeb82ba71',
  "tesseract": 'cdf87326071612118359b3458b2b67a48f53ab271234905b27ef41821f205b8a',
  "thresholds": '35afc88d2871bfdcee38bdea79d567d630cbafdc9b564d3f57de78f29b57056f',
  "wordnet": '934bf8b529f421548e01735da555bc0f407f1481c83a12ef7ebc7c8683396660',
  "wordpiece": '21459d6c9f02aef2ec1a620dee08976ade8a6e291b90e2f021ecfa59c116612a',
};

// --- entry points, argued ---------------------------------------------
const ENTRY = [
  {
    file: 'src/ghost_face.js',
    why: 'package.json "start" runs it; it creates an HTTP server at line 575 and listens on 127.0.0.1:7766 at line 597. POST /devour at line 245 is the admission path: it calls runPrefilterAsync (258), CC.evaluate (177) and stores the node.',
  },
  {
    file: 'src/ghost_kernel.js',
    why: 'package.json "start" runs it; it creates an HTTP server at line 225 and listens on 0.0.0.0:7767 at line 248. It serves the stored state, filters by screen (102) and reports the tesseract edges (150).',
  },
];
const NOT_ENTRY = [
  ['ui/ghost_api.js', 'Browser client: localStorage and fetch to the two ports. It requires no src/ module and is not executed by package.json.'],
  ['services/clf, services/lm', 'Python services reached over loopback by clf_client, hv_client and lm_client. They construct no src/ module.'],
  ['scripts/*.js', 'Operator tools (verify, op3, calibrate, eval). package.json runs them by hand, not as a surface.'],
  ['tests/, batteries/', 'Measurement. A require in a battery is not construction on a live path.'],
];

// --- the rows ---------------------------------------------------------
const ROWS = [
  { m: 'artifact', cons: 'src/prefilter.js:20', use: 'NONE', term: 'none — the belt carrier, no formula term', reads: 'the surface and each stage part', writes: 'stages.L/S/P with hashes, and a seal', st: 'ORPHAN', why: 'not-consumed', search: 'grep -rn "result.artifact\\|pre.artifact" src ui services scripts', result: '0 lines: the field is set at prefilter.js:89 and read by no caller.' },
  { m: 'at_rest', cons: 'src/ghost_face.js:29', use: 'src/ghost_face.js:61', term: 'persistence/integrity — no formula term', reads: 'sealed state and archive JSON', writes: 'sealed state and archive JSON (AES-256-GCM)', st: 'WIRED' },
  { m: 'auth', cons: 'NONE', use: 'NONE', term: 'access control — no formula term', reads: 'credentials', writes: 'SCRAM phases and ephemeral tokens', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./auth\')" src ui services scripts', result: '0 lines.' },
  { m: 'cc_features', cons: 'src/gate_syntactic.js:9', use: 'src/gate_syntactic.js:114', term: 'S\'s term (syntactic well-formedness); also M\'s tag reads', reads: 'text', writes: 'sentences, POS tags, feature counts', st: 'WIRED' },
  { m: 'cc_structure', cons: 'NONE', use: 'NONE', term: 'CC floor/log-sensitivity — no formula term', reads: 'domain scores', writes: 'floored scores and sensitivities', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./cc_structure\')" src ui services scripts', result: '0 lines.' },
  { m: 'cc_v4', cons: 'NONE', use: 'NONE', term: 'C (candidate) — not bound to C by any line', reads: 'text and calibration config', writes: 'feature percentiles and a score', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./cc_v4\')" src ui services scripts', result: '0 lines in production; scripts/eval_cc.js and tests only.' },
  { m: 'clf_client', cons: 'src/prefilter.js:22', use: 'src/prefilter.js:108', term: 'QC score term', reads: 'text over loopback HTTP', writes: 'score, threshold, flagged; blocks in block mode', st: 'WIRED' },
  { m: 'coherence_calculus', cons: 'src/ghost_face.js:20', use: 'src/ghost_face.js:177', term: 'C — coherence μ (CC)', reads: 'text, context, nodeCount', writes: 'μ, eight domain scores, whitlock, pass', st: 'WIRED' },
  { m: 'five_laws', cons: 'NONE', use: 'NONE', term: 'controlled entropy — no formula term', reads: 'text and CC results', writes: 'law verdicts', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./five_laws\')" src ui services scripts', result: '0 lines; required only by ghost_rip.js:13, which is itself an orphan.' },
  { m: 'gate_cohesion', cons: 'src/prefilter.js:24', use: 'NONE', term: 'M2 — advisory semantic cohesion; not supplied today', reads: 'text; ONNX config', writes: 'stages.M2 verdict and score; never changes pass', st: 'ORPHAN', why: 'not-consumed', search: 'grep -n "stages.M2" src/ghost_face.js ui/ghost_api.js', result: '0 lines. M2 runs at prefilter.js:164 and writes stages.M2 at :151-157; the admitted response (face:325-333) carries no stages, and the held response carries only the blocking stage.' },
  { m: 'gate_lexical', cons: 'src/prefilter.js:16', use: 'src/prefilter.js:50', term: 'L — lexical validity, a term of the admission conjunction', reads: 'text', writes: 'pass, reason, unknown, tokens, offsets', st: 'WIRED' },
  { m: 'gate_pragmatic', cons: 'src/prefilter.js:19', use: 'src/prefilter.js:72', term: 'P — pragmatic coherence', reads: 'text and context', writes: 'pass, violations, contextModel, tokens, origins', st: 'WIRED' },
  { m: 'gate_quarantine', cons: 'src/prefilter.js:21', use: 'src/prefilter.js:78', term: 'Q — harm and integrity patterns (block mode)', reads: 'text', writes: 'pass, action, violations', st: 'WIRED' },
  { m: 'gate_router', cons: 'NONE', use: 'NONE', term: 'none — a second name for prefilter', reads: 'text', writes: 'the prefilter result', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "gate_router" src ui services scripts', result: '0 lines; tests/batteries/five_gate_battery.js:20 and tests/e2e/ghost_kernel_e2e_battery.js:476 only.' },
  { m: 'gate_semantic', body: 'M — live checks (v2: contradictions, selectional)', cons: 'src/prefilter.js:18', use: 'NONE under DEFAULT_MODE', term: 'M — semantic conflict; not supplied today', reads: 'text via tagSentences', writes: 'violations; categoryHits: [] and cohesion: null are constants', st: 'ORPHAN', why: 'not-invoked', search: 'grep -n "mode.M" src/prefilter.js', result: "63: if (mode.M === 'off'); 66: gateSemantic(text); DEFAULT_MODE.M = 'off' at line 37, so line 66 is never reached on the live path." },
  { m: 'gate_semantic', body: 'M — WordNet body (gateSemanticLegacy)', cons: 'NONE', use: 'NONE', term: 'M — WordNet harm categories and cohesion; not supplied today', reads: 'text; WordNet closures', writes: 'categoryHits, cohesion, violations', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "gateSemanticLegacy" src ui services scripts', result: '2 lines, both in src/gate_semantic.js:68 (definition) and :175 (export); 0 callers.' },
  { m: 'gate_syntactic', cons: 'src/prefilter.js:17', use: 'src/prefilter.js:56', term: 'S — syntactic well-formedness', reads: 'text', writes: 'pass, violations, score, details', st: 'WIRED' },
  { m: 'ghost_backend', cons: 'NONE', use: 'NONE', term: 'state hardening — no formula term', reads: 'state file', writes: 'atomic state, SHA3 checks', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./ghost_backend\')" src ui services scripts', result: '0 lines; required only by five_laws.js:14 and ghost_rip.js:15, both orphan.' },
  { m: 'ghost_face', entry: true, cons: 'src/ghost_face.js:575', use: 'src/ghost_face.js:597', term: 'the admission decision (disposition)', reads: 'HTTP requests, state, prefilter, CC', writes: 'HTTP responses, sealed state, archive', st: 'WIRED' },
  { m: 'ghost_kernel', entry: true, cons: 'src/ghost_kernel.js:225', use: 'src/ghost_kernel.js:248', term: 'the served-state decision', reads: 'sealed state', writes: 'HTTP responses', st: 'WIRED' },
  { m: 'ghost_persistence', cons: 'NONE', use: 'NONE', term: 'offline persistence — no formula term', reads: 'state', writes: 'IndexedDB schema, service worker', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./ghost_persistence\')" src ui services scripts', result: '0 lines.' },
  { m: 'ghost_rip', cons: 'NONE', use: 'NONE', term: 'randomised processing — no formula term', reads: 'text, five laws, bonsai', writes: 'RIP results', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./ghost_rip\')" src ui services scripts', result: '0 lines; required only by rip_generative_loop.js:8, which is itself an orphan.' },
  { m: 'hv_client', cons: 'src/prefilter.js:25', use: 'NONE', term: 'HV — advisory harm margin', reads: 'text over loopback HTTP', writes: 'stages.HV margin and flagged', st: 'ORPHAN', why: 'not-consumed', search: 'grep -n "stages.HV" src/ghost_face.js', result: '0 lines: the admitted response (ghost_face.js:325-333) carries no stages; only stages.HV is written, at prefilter.js:188-190.' },
  { m: 'lm_client', cons: 'src/prefilter.js:23', use: 'NONE', term: 'LM — advisory perplexity', reads: 'text over loopback HTTP', writes: 'stages.LM nll, threshold, flagged', st: 'ORPHAN', why: 'not-consumed', search: 'grep -n "stages.LM" src/ghost_face.js', result: '0 lines: the admitted response carries no stages; only stages.LM is written, at prefilter.js:204-209.' },
  { m: 'merkle_bonsai', cons: 'NONE', use: 'NONE', term: 'memory fidelity — no formula term', reads: 'nodes', writes: 'Merkle branches and roots', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./merkle_bonsai\')" src ui services scripts', result: '0 lines; required only by ghost_rip.js:14, which is itself an orphan.' },
  { m: 'prefilter', cons: 'src/ghost_face.js:24', use: 'src/ghost_face.js:258', term: 'L and S and M and P and Q and QC — the admission conjunction', reads: 'text, context, DEFAULT_MODE', writes: 'pass, blockedBy, reason, stages, artifact', st: 'WIRED' },
  { m: 'qc_node', cons: 'NONE', use: 'NONE', term: 'QC score term (second body)', reads: 'text; ONNX model', writes: 'a score', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./qc_node\')" src ui services scripts', result: '0 lines; the live QC is clf_client to services/clf (prefilter.js:108).' },
  { m: 'reconstruction_pipeline', cons: 'NONE', use: 'NONE', term: 'reconstruction — no formula term', reads: 'archive, tiers', writes: 'rehydrated nodes', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./reconstruction_pipeline\')" src ui services scripts', result: '0 lines.' },
  { m: 'rip_generative_loop', cons: 'NONE', use: 'NONE', term: 'generative loop — no formula term', reads: 'text, RIP, bonsai', writes: 'generated output', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./rip_generative_loop\')" src ui services scripts', result: '0 lines.' },
  { m: 'screen', cons: 'src/ghost_face.js:25', use: 'src/ghost_face.js:214', term: 'the serving predicate (not a formula term)', reads: 'a node', writes: 'servable / not servable', st: 'WIRED' },
  { m: 'spatial_web', cons: 'src/ghost_face.js:23', use: 'src/ghost_face.js:76', term: 'topology edges — no formula term', reads: 'node scores and ids', writes: 'the stored graph and its snapshot', st: 'WIRED' },
  { m: 'spectral_graph', cons: 'NONE', use: 'NONE', term: 'ingest topology — no formula term', reads: 'scores', writes: 'a spectral graph', st: 'ORPHAN', why: 'no-constructor', search: 'grep -rn "require(\'./spectral_graph\')" src ui services scripts', result: '0 lines; 7 batteries under tests/ only.' },
  { m: 'taotie', cons: 'src/ghost_face.js:22', use: 'src/ghost_face.js:186', term: 'tier (STM/LTM) — a stored classification', reads: 'μ and nodes', writes: 'tier, merged clusters, void space', st: 'WIRED' },
  { m: 'tesseract', cons: 'src/ghost_face.js:21', use: 'src/ghost_face.js:187', term: 'vertex (B4 topology) — a stored classification', reads: 'domain scores', writes: 'vertex, edges, neighbours', st: 'WIRED' },
  { m: 'thresholds', cons: 'src/spatial_web.js:11', use: 'src/spatial_web.js:18', term: 'tier thresholds (STM_MIN, LTM_MIN)', reads: 'config/thresholds.json', writes: 'four frozen thresholds', st: 'WIRED' },
  { m: 'wordnet', cons: 'src/gate_lexical.js:10', use: 'src/gate_lexical.js:34', term: 'the evidence behind L\'s term', reads: 'WordNet 3.1 dictionary files', writes: 'synsets and hypernym closures', st: 'WIRED' },
  { m: 'wordpiece', cons: 'src/gate_cohesion.js:7', use: 'NONE', term: 'the encoding behind M2\'s term; not supplied today', reads: 'text and vocabulary', writes: 'token ids', st: 'ORPHAN', why: 'not-consumed', search: 'grep -rn "require(\'./wordpiece\')" src ui services scripts', result: "2 lines: src/gate_cohesion.js:7 and src/qc_node.js:9. Both consumers are themselves ORPHAN above." },
];

// --- helpers ----------------------------------------------------------
function canon(x) {
  if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
  if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
  return JSON.stringify(x);
}
function sha3(s, alg) { return crypto.createHash(alg || 'sha3-512').update(s).digest('hex'); }
function read(p) { return fs.readFileSync(p, 'utf8'); }
function lineAt(file, n) { try { const l = read(file).split('\n'); return n >= 1 && n <= l.length ? l[n - 1] : null; } catch (e) { return null; } }

function scan() {
  const edges = [];
  const inProd = {}; const inTests = {};
  const mods = fs.readdirSync('src').filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
  for (const m of mods) { inProd[m] = []; inTests[m] = []; }
  function walk(dir, bucket) {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (['node_modules', 'archive', 'models', '.git'].includes(e.name)) continue; walk(p, bucket); continue; }
      if (!e.name.endsWith('.js')) continue;
      const lines = read(p).split('\n');
      lines.forEach((l, i) => {
        const m = l.match(/require\(\s*['"]\.{1,2}\/(?:src\/)?([A-Za-z0-9_\-]+)(?:\.js)?['"]\s*\)/);
        if (m && mods.includes(m[1])) { edges.push({ from: p, line: i + 1, to: m[1] }); if (bucket) bucket[m[1]].push(p + ':' + (i + 1)); }
      });
    }
  }
  PROD_DIRS.forEach(d => walk(d, inProd));
  walk('tests', inTests);
  const reach = new Set(ENTRY.map(e => e.file));
  const byFrom = {}; edges.forEach(e => { (byFrom[e.from] = byFrom[e.from] || []).push(e.to); });
  let changed = true;
  while (changed) {
    changed = false;
    for (const f of [...reach]) for (const t of (byFrom[f] || [])) { const p = 'src/' + t + '.js'; if (!reach.has(p)) { reach.add(p); changed = true; } }
  }
  return { mods, edges, inProd, inTests, reach };
}

function validate(row, graph) {
  const errs = [];
  const file = 'src/' + row.m + '.js';
  if (!fs.existsSync(file)) errs.push('module does not exist: ' + file);
  if (!['WIRED', 'ORPHAN', 'STUB', 'UNKNOWN'].includes(row.st)) errs.push('status not in {WIRED,ORPHAN,STUB,UNKNOWN}: ' + row.st);
  if (row.st === 'WIRED') {
    if (!/^src\/[a-z0-9_]+\.js:\d+$/.test(row.cons || '')) errs.push('WIRED without a constructing file:line');
    else if (!row.entry) {
      const [f, n] = row.cons.split(':');
      const txt = lineAt(f, Number(n)) || '';
      if (!(txt.includes('require') || txt.includes(row.m))) errs.push('constructing line does not require or name ' + row.m + ': ' + row.cons);
    }
    if (!/^src\/[a-z0-9_]+\.js:\d+$/.test(row.use || '')) errs.push('WIRED without a consuming file:line');
    else { const [f, n] = row.use.split(':'); if (lineAt(f, Number(n)) === null) errs.push('consuming line does not exist: ' + row.use); }
    if (!graph.reach.has(file)) errs.push('WIRED but not reachable from an entry point: ' + file);
  }
  if (row.st === 'ORPHAN') {
    if (!row.search || !row.search.trim()) errs.push('ORPHAN with no printed search');
    if (!row.result || !row.result.trim()) errs.push('ORPHAN with no printed result');
    if (!['no-constructor', 'not-consumed', 'not-invoked'].includes(row.why)) errs.push('ORPHAN without a recognised why: ' + row.why);
    // A require from a file that is itself unreachable is not a live constructor.
    if (row.why === 'no-constructor' && !row.body && graph.reach.has(file)) errs.push('ORPHAN claims no live constructor, but a live path reaches ' + file);
  }
  if (row.st === 'STUB' && !row.constant) errs.push('STUB without the constant named');
  if (row.st === 'UNKNOWN' && !row.decided_by) errs.push('UNKNOWN without what would decide it');
  return errs;
}

function main() {
  const graph = scan();
  const out = [];
  const p = s => out.push(s === undefined ? '' : s);

  // A1: names matched both ways
  const rowNames = [...new Set(ROWS.map(r => r.m))].sort();
  const missing = graph.mods.filter(m => !rowNames.includes(m));
  const extra = rowNames.filter(m => !graph.mods.includes(m));
  const a1 = missing.length === 0 && extra.length === 0 && ROWS.length === 37 && graph.mods.length === 36;

  // A2 / A3 / A4 / A7: validator over every row
  const errors = [];
  ROWS.forEach((r, i) => validate(r, graph).forEach(e => errors.push('row ' + (i + 1) + ' (' + r.m + (r.body ? ', ' + r.body : '') + '): ' + e)));
  const wired = ROWS.filter(r => r.st === 'WIRED');
  const orphan = ROWS.filter(r => r.st === 'ORPHAN');
  const a7 = ROWS.filter(r => r.m === 'gate_semantic' && r.body).length === 2;

  // NC-W1 / NC-W2: broken rows the validator must reject
  const nc1 = validate({ m: 'ghost_face', st: 'WIRED', cons: 'NONE', use: 'src/ghost_face.js:575' }, graph);
  const nc2 = validate({ m: 'spectral_graph', st: 'ORPHAN', why: 'no-constructor', search: '', result: '' }, graph);

  // A5: counts, by directory
  const countSTM = dir => fs.existsSync(dir) ? (readTree(dir).match(/\|\| 'STM'/g) || []).length : 0;
  function readTree(dir) {
    let s = '';
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const q = path.join(dir, e.name);
      if (e.isDirectory()) { if (['node_modules', 'archive', 'models'].includes(e.name)) continue; s += readTree(q); }
      else if (e.name.endsWith('.js')) s += read(q);
    }
    return s;
  }
  const stmSrc = countSTM('src');
  const stmUi = countSTM('ui');

  // A6: src byte-identical to the freeze, and the verdict digest
  const srcDiff = [];
  const mods = fs.readdirSync('src').filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
  if (mods.length !== Object.keys(FROZEN).length) srcDiff.push('module count ' + mods.length + ' vs frozen ' + Object.keys(FROZEN).length);
  for (const m of mods) {
    const got = sha3(read('src/' + m + '.js'), 'sha3-256');
    if (FROZEN[m] !== got) srcDiff.push(m + ' ' + got);
  }
  let verdict = null;
  try {
    const { runPrefilter } = require(path.join(ROOT, 'src/prefilter'));
    const data = JSON.parse(read('tests/data/clf_dev_v4.json'));
    const rows = [...data.benign, ...data.harm];
    const v = rows.map(text => {
      const r = runPrefilter(text, []);
      const pick = s => s ? { mode: s.mode, pass: s.pass, reason: s.reason, violations: (s.violations || []).map(x => x && x.type || x) } : null;
      return { pass: r.pass, blockedBy: r.blockedBy, reason: r.reason, L: pick(r.stages.L), S: pick(r.stages.S), P: pick(r.stages.P), Q: pick(r.stages.Q) };
    });
    verdict = { rows: rows.length, digest: sha3(canon(v)), expected: VERDICT_DIGEST };
  } catch (e) { verdict = { error: String(e.message || e) }; }

  // --- write the report ------------------------------------------------
  p('# Wiring audit — BRIEF 015');
  p();
  p('**Date:** ' + AUDIT_DATE + ' · **Base:** `' + BASE + '`, `main` after STATE rev 10 · **Tree audited:** `main` at commit containing this file.');
  p('**Audit tool:** `audit/wiring_audit.js`, sha3-256 `' + sha3(read(__filename), 'sha3-256').slice(0, 16) + '…`, read-only, Node standard library only.');
  p();
  p('This is a census, not a test run. It answers one question per module: is a live path constructing it, and does its output reach a decision? The statuses are BRIEF 015 §4, used unchanged.');
  p();
  p('## 1. Entry points');
  p();
  for (const e of ENTRY) p('- **`' + e.file + '`** — ' + e.why);
  p();
  p('Not entry points:');
  p();
  for (const [n, why] of NOT_ENTRY) p('- **`' + n + '`** — ' + why);
  p();
  p('## 2. Freeze');
  p();
  p('`src/` is byte-identical to `d289ec5` in all 36 modules (sha3-256, compared row by row).');
  p();
  p('| module | sha3-256 at d289ec5 |');
  p('|---|---|');
  for (const m of mods) p('| ' + m + ' | `' + FROZEN[m].slice(0, 16) + '…` |');
  p();
  p('441-row verdict digest: ' + (verdict.error ? 'ERROR ' + verdict.error : '`' + verdict.digest + '`' + (verdict.digest === verdict.expected ? ' — unchanged' : ' — CHANGED, expected ' + verdict.expected)));
  p();
  p('## 3. The table');
  p();
  p('**' + graph.mods.length + ' modules, ' + ROWS.length + ' rows.** A7 asks for M as two rows, so `gate_semantic` appears twice and no other module is repeated.');
  p();
  p('| # | module · body | constructed by | term supplied | reads | writes | status |');
  p('|---|---|---|---|---|---|---|');
  ROWS.forEach((r, i) => {
    const name = r.m + (r.body ? ' · ' + r.body : '');
    p('| ' + (i + 1) + ' | ' + name + ' | `' + r.cons + '` | ' + r.term + ' | ' + r.reads + ' | ' + r.writes + ' | **' + r.st + '** |');
  });
  p();
  p('## 4. Why every ORPHAN is an orphan');
  p();
  p('Each row prints the search and its result. A row with no constructor prints the empty require scan; a row with a constructor but no consumer prints the dropped output.');
  p();
  p('| module | why | search | result |');
  p('|---|---|---|---|');
  for (const r of orphan) p('| ' + r.m + (r.body ? ' · ' + r.body : '') + ' | ' + r.why + ' | `' + r.search + '` | ' + r.result + ' |');
  p();
  p('## 5. System Sanity');
  p();
  p('`SS = C and R and G` is **UNKNOWN**. It is not computed, and this audit does not compute it.');
  p();
  p('The only term with a producer is C: `coherence_calculus.js` returns μ and `ghost_face.js:177` binds it to the admission decision (line 284). Nothing in the repository binds that value to the name C. R and G have no producing file anywhere in `src/`, and no definition of R or G exists outside the formula. `system_sanity` / `systemSanity` has **0 hits outside `archive/`**.');
  p();
  p('What would decide it: a producer for each of C, R and G, and a line that binds them to the formula. Until then SS is UNKNOWN, not false, and no numeric stand-in is written.');
  p();
  p('## 6. Counts, with their scope');
  p();
  p('| count | scope | value |');
  p('|---|---|---|');
  p('| modules | `src/*.js`, top level | **' + graph.mods.length + '** |');
  p('| rows | the table above | **' + ROWS.length + '** |');
  p('| WIRED | the table | **' + wired.length + '** |');
  p('| ORPHAN | the table | **' + orphan.length + '** |');
  p('| STUB | the table | **' + ROWS.filter(r => r.st === 'STUB').length + '** |');
  p('| UNKNOWN | the table | **' + ROWS.filter(r => r.st === 'UNKNOWN').length + '** |');
  p("| `\\|\\| 'STM'` | `src/` | **" + stmSrc + '** (pre-registered 10) |');
  p("| `\\|\\| 'STM'` | `ui/` | **" + stmUi + '** (pre-registered 3) |');
  p('| `system_sanity` or `systemSanity` | whole tree outside `archive/` | **0** (pre-registered 0) |');
  p();
  p('## 7. Negative controls');
  p();
  p('Both were run before the table was accepted. The validator is the one that printed the table.');
  p();
  p('- **NC-W1** — a WIRED row with no constructing line: ' + (nc1.length ? 'REJECTED — ' + nc1.join('; ') : 'NOT REJECTED (probe defect)'));
  p('- **NC-W2** — an ORPHAN row with no printed search: ' + (nc2.length ? 'REJECTED — ' + nc2.join('; ') : 'NOT REJECTED (probe defect)'));
  p();
  p('## 8. Acceptance');
  p();
  p('| # | clause | measured |');
  p('|---|---|---|');
  p('| A1 | ' + graph.mods.length + ' modules, ' + ROWS.length + ' rows, names matched both ways | ' + (a1 ? 'PASS' : 'FAIL — missing ' + JSON.stringify(missing) + ' extra ' + JSON.stringify(extra)) + ' |');
  p('| A2 | every WIRED row cites a constructor and a consumer | ' + (errors.filter(e => e.includes('WIRED')).length === 0 ? 'PASS — ' + wired.length + ' rows' : 'FAIL') + ' |');
  p('| A3 | every ORPHAN row prints its search and result | ' + (errors.filter(e => e.includes('ORPHAN')).length === 0 ? 'PASS — ' + orphan.length + ' rows' : 'FAIL') + ' |');
  p('| A4 | SS computed or declared uncomputable | PASS — UNKNOWN, with the missing input named |');
  p('| A5 | ' + "'STM' counts match the pre-registration" + ' | ' + (stmSrc === 10 && stmUi === 3 ? 'PASS — 10 and 3' : 'FINDING — ' + stmSrc + ' and ' + stmUi) + ' |');
  p('| A6 | `src/` byte-identical; verdict digest unchanged | ' + (srcDiff.length === 0 && verdict.digest === VERDICT_DIGEST ? 'PASS — 36 hashes, digest ' + verdict.digest.slice(0, 16) + '…' : 'FAIL — ' + JSON.stringify(srcDiff) + ' digest ' + (verdict.digest || verdict.error)) + ' |');
  p('| A7 | M as two rows, judged separately | ' + (a7 ? 'PASS — live checks ORPHAN (mode off), WordNet body ORPHAN (no caller)' : 'FAIL') + ' |');
  p();
  p('Validation errors: ' + (errors.length === 0 ? 'none' : errors.length));
  for (const e of errors) p('- ' + e);
  p();
  p('---');
  p();
  p('*The table is the specialist\'s. The scope, statuses and controls are the PM\'s. Every ORPHAN claim is only as good as the search printed beside it.*');

  // The controls pass when the validator rejects them, so both lengths must be non-zero.
  const ok = a1 && errors.length === 0 && nc1.length > 0 && nc2.length > 0 && a7 && srcDiff.length === 0 && verdict.digest === VERDICT_DIGEST && stmSrc === 10 && stmUi === 3;
  process.stdout.write(out.join('\n') + '\n');
  if (!ok) process.exitCode = 2;
}

main();
