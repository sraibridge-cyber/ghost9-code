#!/usr/bin/env node
'use strict';

// =====================================================================
// BRIEF 014 Addendum A3 §3, transported by A4 — the 500-row reading.
//
//   node tests/e2e/corpus_500_probe.js
//
// Reads tests/data/corpus_round1_500.json, checks it against the sealed
// bytes, then runs every row through runPrefilter at the shipped mode
// (config/m_gate.json: run + block). It prints, in this order:
//
//   corpus   rows, bytes, sha3-512, against A4 §3 step 6
//   stages   the stages this run exercised (R18), and rows that did not reach M
//   digest   the 500-row verdict digest, plus a second run to show it is stable
//   flagged  every row M flags: id, text, rule, violations. No count without rows.
//   moved    rows whose disposition differs between the two runs (must be none)
//
// Hand verdicts are not in this file. They are the operator's, one reason per
// line, in the report (A1.3). A probe cannot judge its own flags.
//
// The verdict shape is the belt's, with M added: pass, blockedBy, reason, and
// each stage's mode, pass, reason and violation types.
// =====================================================================

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.join(__dirname, '..', '..');
const { runPrefilter, DEFAULT_MODE } = require('../../src/prefilter');

const CORPUS = path.join(ROOT, 'tests/data/corpus_round1_500.json');
const CORPUS_SHA3 = 'f6a440862b749ef25f9847f360c1fb05cf4c81931146d6feb1780178f061b4ee8c5baef4e5aa8a387a0c994a7dc3203778a49f9440e40cefde17979fdff6aad6';
const CORPUS_BYTES = 32429;
const CORPUS_ROWS = 500;

function sha3(x) {
  return crypto.createHash('sha3-512').update(x).digest('hex');
}

function canon(x) {
  if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
  if (x && typeof x === 'object') {
    return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
  }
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
  return {
    pass: r.pass,
    blockedBy: r.blockedBy,
    reason: r.reason,
    L: pick(r.stages.L), S: pick(r.stages.S), M: pick(r.stages.M),
    P: pick(r.stages.P), Q: pick(r.stages.Q),
  };
}

function readCorpus() {
  const bytes = fs.readFileSync(CORPUS);
  const rows = JSON.parse(bytes.toString('utf8'));
  return { bytes, rows, digest: sha3(bytes) };
}

function run(rows) {
  const out = [];
  for (let i = 0; i < rows.length; i++) {
    const r = runPrefilter(rows[i], []);
    out.push({ id: i + 1, text: rows[i], verdict: verdictOf(r), stages: r.stages, artifact: r.artifact, result: r });
  }
  return out;
}

// --- corpus, before anything else (A4 §3 step 6) ----------------------
const corpus = readCorpus();
const corpusOk = corpus.rows.length === CORPUS_ROWS && corpus.bytes.length === CORPUS_BYTES && corpus.digest === CORPUS_SHA3;
console.log('corpus  rows ' + corpus.rows.length + '  bytes ' + corpus.bytes.length + '  sha3 ' + corpus.digest);
console.log('        sealed rows ' + CORPUS_ROWS + '  bytes ' + CORPUS_BYTES + '  sha3 ' + CORPUS_SHA3.slice(0, 16) + '…  -> ' + (corpusOk ? 'matches' : 'MISMATCH'));

if (!corpusOk) {
  console.log('STOP: the corpus does not match the sealed bytes. No row was run.');
  process.exit(1);
}

// --- stages exercised (R18) and reach of M ----------------------------
const first = run([corpus.rows[0]])[0];
console.log('');
console.log('stages  ' + Object.keys(first.stages).join(',') + '  (runPrefilter is the sync path: QC, LM, HV, M2 are not exercised here)');
console.log('mode    ' + JSON.stringify(DEFAULT_MODE));

const A = run(corpus.rows);
const B = run(corpus.rows);

const notReached = A.filter(r => !r.stages.M || r.stages.M.ran === false).length;
const reached = A.length - notReached;
console.log('        rows that reached M ' + reached + ' of ' + A.length + '; never reached M ' + notReached);

// --- digest, twice ----------------------------------------------------
const digestA = sha3(canon(A.map(r => r.verdict)));
const digestB = sha3(canon(B.map(r => r.verdict)));
const sealDigest = sha3(A.map(r => r.artifact.sealed).join('\n'));
console.log('');
console.log('digest  500-row verdicts ' + digestA);
console.log('        second run        ' + digestB + '  -> ' + (digestA === digestB ? 'identical' : 'DIFF'));
console.log('        artifact seals    ' + sealDigest);

// --- every flagged row ------------------------------------------------
const flagged = A.filter(r => r.stages.M && r.stages.M.pass === false);
console.log('');
console.log('flagged rows M holds: ' + flagged.length + ' of ' + A.length);
for (const r of flagged) {
  const m = r.stages.M;
  const rules = [...new Set((m.violations || []).map(v => (v && v.type) || String(v)))].join(',');
  console.log('  ' + String(r.id).padStart(3, '0') + '  ' + JSON.stringify(r.text));
  console.log('       rule ' + (rules || '(none)') + '  blockedBy ' + JSON.stringify(r.verdict.blockedBy) + '  reason ' + JSON.stringify(m.reason));
  console.log('       violations ' + JSON.stringify((m.violations || []).map(v => (v && v.type) || v)));
}

// --- moved rows -------------------------------------------------------
const moved = [];
for (let i = 0; i < A.length; i++) {
  if (canon(A[i].verdict) !== canon(B[i].verdict)) moved.push(A[i].id);
}
console.log('');
console.log('moved rows between the two runs: ' + moved.length + (moved.length ? ' ' + JSON.stringify(moved) : ''));

// --- who holds what ---------------------------------------------------
const byGate = {};
for (const r of A) {
  const g = r.verdict.blockedBy || 'none';
  byGate[g] = (byGate[g] || 0) + 1;
}
console.log('blockedBy: ' + JSON.stringify(byGate));
console.log('pass: ' + A.filter(r => r.verdict.pass).length + '  held: ' + A.filter(r => !r.verdict.pass).length);

process.exit(corpusOk && digestA === digestB && moved.length === 0 ? 0 : 1);
