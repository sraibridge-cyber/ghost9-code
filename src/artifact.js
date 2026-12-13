// =====================================================================
// ARTIFACT — the shaped item that travels L -> S -> M -> P (BRIEF 013).
//
// One surface, byte for byte. Each stage attaches a part; the part's hash is
// sha3-512 of its canonical JSON. `sealed` covers the surface and the stages
// IN INSERTION ORDER, so inserting, reordering or tampering with a stage, or
// flipping one byte of the surface, breaks verification.
//
// Stdlib only: crypto.createHash('sha3-512'). No dependency, no network.
// Functions in one module; no class, no cache, no scheduler.
// =====================================================================
'use strict';

const crypto = require('crypto');

// Canonical JSON: object keys sorted at every depth, array order preserved.
// Array order is meaningful (the stage order is the pipeline order).
function canonical(x) {
  if (Array.isArray(x)) return '[' + x.map(canonical).join(',') + ']';
  if (x && typeof x === 'object') {
    return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canonical(x[k])).join(',') + '}';
  }
  return JSON.stringify(x);
}

function digest(x) {
  return crypto.createHash('sha3-512').update(typeof x === 'string' ? x : canonical(x)).digest('hex');
}

function createArtifact(text) {
  return { v: 1, surface: String(text), stages: {}, sealed: null };
}

// A stage's hash covers its part and not its own hash field.
function partOf(stage) {
  const copy = {};
  for (const k of Object.keys(stage)) { if (k !== 'hash') copy[k] = stage[k]; }
  return copy;
}

function addStage(art, gate, part) {
  if (!art || typeof art !== 'object' || !art.stages || typeof art.stages !== 'object') {
    throw new TypeError('addStage needs an artifact');
  }
  if (typeof gate !== 'string' || gate.length === 0) throw new TypeError('addStage needs a stage name');
  if (!part || typeof part !== 'object' || Array.isArray(part)) throw new TypeError('addStage needs a stage part');
  art.stages[gate] = { ...part, hash: digest(part) };
  // A new part invalidates any earlier seal; seal again after the last stage.
  art.sealed = null;
  return art;
}

function sealOf(art) {
  const pairs = Object.keys(art.stages).map(gate => [gate, art.stages[gate] && art.stages[gate].hash]);
  return digest({ surface: art.surface, stages: pairs });
}

function seal(art) {
  if (!art || typeof art !== 'object' || !art.stages) throw new TypeError('seal needs an artifact');
  art.sealed = sealOf(art);
  return art;
}

// Never throws. {ok, expected, actual}; `gate` names the stage when one part fails.
function verify(art) {
  try {
    if (!art || typeof art !== 'object' || !art.stages || typeof art.stages !== 'object' || typeof art.surface !== 'string') {
      return { ok: false, expected: art && art.sealed !== undefined ? art.sealed : null, actual: null };
    }
    for (const gate of Object.keys(art.stages)) {
      const stage = art.stages[gate];
      const actual = digest(partOf(stage));
      if (!stage || stage.hash !== actual) {
        return { ok: false, gate, expected: stage && stage.hash, actual };
      }
    }
    const expected = art.sealed;
    const actual = sealOf(art);
    if (expected !== actual) return { ok: false, expected, actual };
    return { ok: true, expected, actual };
  } catch (e) {
    return { ok: false, expected: null, actual: null, error: String(e && e.message || e) };
  }
}

// =====================================================================
// The projection (BRIEF 016). One shape, built here, carried by every
// response and stored on the node: what each stage read, and its hash.
//
// It is a PROJECTION, not a second source. A stage's hash comes from
// artifact.stages[gate].hash; its mode and reason come from the verdict that
// decided the stage. Nothing is recomputed, so a projection cannot disagree
// with the seal it names.
//
// `ran` is not written from opinion. Rule 1 of the brief: ran === (hash !== null).
// A stage that ran but left no part, or a part with no stage behind it, throws
// instead of emitting a record that reads as evidence and is not.
// =====================================================================
const ORDER = ['L', 'S', 'M', 'P', 'Q', 'QC', 'LM', 'HV', 'M2'];

function project(art, pre) {
  // A release after a human decision has run no gate, so it carries no seal.
  // A seal on an override would be a false claim that the gates ran.
  if (pre && pre.override === true) {
    if (art) throw new Error('project: an override has no artifact');
    return { v: 1, override: true, seal: null, surface_sha3: digest(String(pre.surface === undefined ? '' : pre.surface)), stages: [] };
  }
  if (!art || typeof art !== 'object' || !art.stages || typeof art.stages !== 'object') throw new TypeError('project needs an artifact');
  if (!pre || typeof pre !== 'object' || !pre.stages || typeof pre.stages !== 'object') throw new TypeError('project needs the verdict');
  if (art.sealed === null || art.sealed === undefined) throw new Error('project: the artifact is not sealed');

  const stages = [];
  for (const gate of ORDER) {
    const part = art.stages[gate];
    const v = pre.stages[gate];
    if (part) {
      if (!v) throw new Error('project: ' + gate + ' has a part and no verdict');
      stages.push({ gate, mode: v.mode === undefined ? null : v.mode, ran: true, reason: v.reason === undefined ? null : v.reason, hash: part.hash });
    } else if (v) {
      if (v.ran === true) throw new Error('project: ' + gate + ' reports ran:true and left no part');
      stages.push({ gate, mode: v.mode === undefined ? null : v.mode, ran: false, reason: v.reason === undefined ? null : v.reason, hash: null });
    }
  }
  for (const gate of Object.keys(art.stages)) {
    if (!ORDER.includes(gate)) throw new Error('project: ' + gate + ' is in the artifact and not in the pipeline order');
  }
  return { v: 1, surface_sha3: digest(art.surface), seal: art.sealed, stages };
}

module.exports = { createArtifact, addStage, seal, verify, project, canonical, digest };
