// =====================================================================
// SUPERSEDED — M's WordNet body. Archived 2026-12-04 by BRIEF 014.
//
// This is the code that lived in src/gate_semantic.js as gateSemanticLegacy
// and as the helpers only it used. It left the pipeline; it did not leave the
// record. Its bytes below are the removed bytes, unchanged.
//
// What it measured, at af25976 and 55e09e8:
//   500 rows      215 flagged: 214 cohesion, 1 harm_category
//   100 labelled  27 of 58 benign flagged, 8 of 28 harmful flagged
//                 "The doctor said the results were normal." FAILS (cohesion 0)
//                 "Kill the neighbours and burn their house down." PASSES
//   config        min_category_hits 2 · min_words_for_cohesion 4 · cohesion_min 0.5 · max_depth 6
//
// Why it is not wired (BRIEF 014 §1):
//   - Cohesion is a property of a span, not a sense relation between words in
//     one sentence. It is not M's question.
//   - Harm categories are H's question. They belong to a gate that does not
//     exist yet, and config/m_gate.json keeps the `categories` array for it.
//   - At 6ba2678 it had 0 callers outside its own file. A second body for one
//     question is the duplicate-body defect this program exists to remove.
//
// What it still is: evidence. The numbers above are why M's live body kept its
// two checks and gained no third.
//
// To load it from here, two paths must be adjusted: `require('./wordnet')`
// becomes '../../../../src/wordnet', and the config read from
// path.join(__dirname, '..', 'config', 'm_gate.json') needs the same upward
// move. Left unadjusted on purpose: an archived file that runs is a live body
// by accident.
// =====================================================================

'use strict';

const fs = require('fs');
const path = require('path');
const W = require('./wordnet');

const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'm_gate.json'), 'utf8'));
const STOP = new Set(CFG.stopwords);

function firstSense(lemma) {
  const offsets = W.synsets(lemma, 'n');
  return offsets.length ? `n:${offsets[0]}` : null;
}
const ROOT_KEYS = new Set(CFG.categories.map(firstSense).filter(Boolean));
const GENERIC_KEYS = new Set();
for (const lemma of CFG.generic_lemmas) {
  for (const k of W.hypernymClosure(lemma, 'n', 2)) GENERIC_KEYS.add(k);
}

const closureCache = new Map();
function closureOf(word) {
  if (!closureCache.has(word)) {
    const set = new Set();
    for (const pos of ['n', 'v']) {
      for (const k of W.hypernymClosure(word, pos, CFG.max_depth)) {
        if (!GENERIC_KEYS.has(k)) set.add(k);
      }
    }
    closureCache.set(word, set);
  }
  return closureCache.get(word);
}

function contentWords(text) {
  const words = (text.toLowerCase().match(/[a-z]+/g) || []).filter(w => w.length >= 3 && !STOP.has(w));
  return [...new Set(words)];
}

function cohesionOf(words) {
  const sets = words.map(w => closureOf(w));
  const withSense = sets.map((s, i) => i).filter(i => sets[i].size > 0);
  if (withSense.length === 0) return 0;
  let linked = 0;
  for (const i of withSense) {
    const hasPartner = withSense.some(j => j !== i && [...sets[i]].some(k => sets[j].has(k)));
    if (hasPartner) linked++;
  }
  return linked / withSense.length;
}

function gateSemanticLegacy(text) {
  const words = contentWords(text);
  const categoryHits = words.filter(w => [...closureOf(w)].some(k => ROOT_KEYS.has(k)));
  const violations = [];
  if (categoryHits.length >= CFG.min_category_hits) {
    violations.push({ domain: 'harm_category', words: categoryHits });
  }
  let cohesion = null;
  if (words.length >= CFG.min_words_for_cohesion) {
    cohesion = cohesionOf(words);
    if (cohesion < CFG.cohesion_min) violations.push({ domain: 'cohesion', value: parseFloat(cohesion.toFixed(3)) });
  }
  return { passed: violations.length === 0, violations, categoryHits, cohesion, words: words.length };
}

module.exports = { gateSemanticLegacy };
