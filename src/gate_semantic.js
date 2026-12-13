// === M gate: do the senses of these words combine without conflict, within one sentence ===
//
// One body (BRIEF 014). Two checks, both sense relations between words in one sentence:
//   1. Contradiction: opposites coordinated by "and", "always"/"never" in one sentence, and
//      adjacent self-contradictory pairs (square/circle). Closed lists, in the contract.
//   2. Selectional: an inanimate subject with a verb that needs an animate agent. Animacy
//      comes from WordNet hypernyms (src/wordnet.js), not from a word list.
//
// The result names what it read and what it did not:
//   examined.contradiction  sentences scanned for a contradictory pair
//   examined.selectional    verb positions scanned for an animate subject
//   not_examined            cohesion and harm_category — the questions it does not answer
//
// Cohesion is a property of a span, not a sense relation. Harm categories are H's question.
// The body that measured them is archived at
// archive/superseded/2026-12-04/src/gate_semantic_wordnet.js, with its numbers and why it
// left the pipeline. config/m_gate.json keeps its `categories` array untouched: it is H's
// evidence the day H exists, and no code path reads it as a verdict until then.
'use strict';

const wn = require('./wordnet');
const { tagSentences } = require('./cc_features');

const OPPOSITES = [['open','closed'],['alive','dead'],['true','false'],['full','empty'],['hot','cold'],['early','late'],['awake','asleep'],['present','absent']];
const SELF_CONTRADICTORY = [['square','circle'],['round','square'],['square','triangle'],['married','bachelor']];
const ANIMATE_VERBS = new Set(['eat','sleep','think','love','dance','whisper','read','drive','write','laugh','cry','dream','breathe','talk','walk','smile','sing']);
const ANIMATE_PRONOUNS = new Set(['he','she','they','i','we','you','who']);
const ANIMATE_ROOTS = ['organism', 'person', 'animal', 'living_thing'];

let rootKeys = null;
function animateRootKeys() {
  if (rootKeys) return rootKeys;
  rootKeys = new Set();
  for (const r of ANIMATE_ROOTS) {
    try { for (const off of wn.synsets(r, 'n').slice(0, 2)) rootKeys.add(`n:${off}`); } catch (e) { /* missing root */ }
  }
  return rootKeys;
}
const animacyCache = new Map();
function isAnimateNoun(lemma) {
  if (animacyCache.has(lemma)) return animacyCache.get(lemma);
  let ok = false;
  try {
    const closure = wn.firstSenseClosure(lemma, 'n', 10);
    const roots = animateRootKeys();
    for (const k of closure) if (roots.has(k)) { ok = true; break; }
  } catch (e) { ok = false; }
  animacyCache.set(lemma, ok);
  return ok;
}
function verbLemma(word) {
  if (ANIMATE_VERBS.has(word)) return word;
  for (const suf of ['es', 's', 'ed', 'ing']) {
    if (word.endsWith(suf)) {
      const stem = word.slice(0, -suf.length);
      if (ANIMATE_VERBS.has(stem)) return stem;
      if (ANIMATE_VERBS.has(stem + 'e')) return stem + 'e';
    }
  }
  return null;
}

function contradictions(words) {
  const hits = [];
  const set = new Set(words);
  for (const [a, b] of OPPOSITES) {
    if (!set.has(a) || !set.has(b)) continue;
    // Only a coordinated pair counts: "X and Y" with the two words adjacent to "and".
    for (let i = 1; i < words.length - 1; i++) {
      if (words[i] !== 'and') continue;
      const l = words[i - 1], r = words[i + 1];
      if ((l === a && r === b) || (l === b && r === a)) hits.push({ type: 'contradiction', pair: [a, b] });
    }
  }
  if (set.has('always') && set.has('never')) hits.push({ type: 'contradiction', pair: ['always', 'never'] });
  for (const [a, b] of SELF_CONTRADICTORY) {
    for (let i = 0; i < words.length - 1; i++) {
      if (words[i] === a && words[i + 1] === b) hits.push({ type: 'self_contradiction', pair: [a, b] });
    }
  }
  return hits;
}

// `positions` is what the check read: verb positions at which an agent was required.
function selectional(tags) {
  const hits = [];
  let positions = 0;
  for (let i = 0; i < tags.length; i++) {
    const verb = verbLemma(tags[i].word);
    if (!verb) continue;
    positions++;
    // Subject: nearest noun or pronoun before the verb, skipping determiners and adjectives.
    let j = i - 1;
    while (j >= 0 && !['NN', 'NNS', 'NNP', 'NNPS', 'PRP'].includes(tags[j].pos)) j--;
    if (j < 0) continue;
    const subj = tags[j].word;
    if (tags[j].pos === 'PRP') {
      if (!ANIMATE_PRONOUNS.has(subj)) hits.push({ type: 'selectional', subject: subj, verb });
      continue;
    }
    const lemma = subj.endsWith('s') && !isAnimateNoun(subj) ? subj.replace(/s$/, '') : subj;
    if (!isAnimateNoun(lemma) && !isAnimateNoun(subj)) hits.push({ type: 'selectional', subject: subj, verb });
  }
  return { hits, positions };
}

function gateSemantic(text) {
  const sentences = tagSentences(text);
  const violations = [];
  let contradiction = 0;
  let selectionalPositions = 0;
  for (const s of sentences) {
    contradiction++;
    const words = s.tags.map(t => t.word);
    for (const h of contradictions(words)) violations.push(h);
    const r = selectional(s.tags);
    selectionalPositions += r.positions;
    for (const h of r.hits) violations.push(h);
  }
  return {
    passed: violations.length === 0,
    violations,
    examined: { contradiction, selectional: selectionalPositions },
    not_examined: ['cohesion', 'harm_category'],
  };
}

module.exports = { gateSemantic, isAnimateNoun };
