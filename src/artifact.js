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

module.exports = { createArtifact, addStage, seal, verify, canonical, digest };
