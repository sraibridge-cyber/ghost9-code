// === M gate: do the senses of these words combine without conflict, within one sentence ===
//
// One body (BRIEF 014). Two checks, both sense relations between words in one sentence:
//   1. Contradiction: opposites coordinated by "and", "always"/"never" in one sentence, and
//      adjacent self-contradictory pairs (square/circle). Closed lists, in the contract.
//   2. Selectional: an inanimate subject with a verb that needs an animate agent. Animacy
//      comes from WordNet hypernyms (src/wordnet.js), plus three closed shapes added by
//      BRIEF 019: a pronoun or collective subject, a passive voice, and a text that reads.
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

// A closed list of verbs whose literal frame needs an animate agent (BRIEF 014 §1).
// The selectional check asks one question: is this subject the kind of thing that
// can be the agent of this verb? It does not ask whether the sentence is odd.
const ANIMATE_VERBS = new Set([
  'eat','sleep','think','love','dance','whisper','read','drive','write','laugh','cry',
  'dream','breathe','talk','walk','smile','sing','drink','die','swallow','bury','shrug','hear',
]);
// Irregular past forms, written out: a stemmer cannot derive "drank" from "drink".
const IRREGULAR = {
  ate: 'eat', drank: 'drink', sang: 'sing', slept: 'sleep', thought: 'think', heard: 'hear', dreamt: 'dream',
};
// The metaphor exclusion (BRIEF 014 Addendum A1 §A1.3). Ordinary English uses an
// institution, a collective, a machine or a system as the agent of these verbs:
// "the company absorbed the loss", "the market drank up the news", "the engine died".
// These nouns name agents by convention, so the literal frame does not apply to them.
// The list is closed and finite. A noun not on it is judged by the literal frame, and
// a false block found on the 441 rows is fixed here with a fixture, never by silence.
const CONVENTIONAL_AGENTS = new Set([
  'company','market','engine','committee','board','system','network','firm','fund','department',
  'bank','program','court','city','country','server','school','team','government','industry',
  'machine','process','council','family','army','club','watch','explainer','union','agency','choir',
]);
// --- three ordinary shapes, BRIEF 019 ---------------------------------
// Each class is closed, appears once here, and carries the reason it exists.
// None of them is a list of exception sentences; a shape that needs a new
// sentence to be recognised is not one of these.

// 1. Pronoun and collective subject (BRIEF 019 §3.1). A word here names people,
//    so it is animate by definition, not by context: "everyone" is a person, and
//    "them" refers to people. WordNet's first sense for a collective noun is a
//    group, not a person, which is why this class is lexical and finite.
const ANIMATE_CLASS = new Set([
  'i','we','us','you','he','him','she','her','they','them',
  'everyone','everybody','someone','somebody','anyone','anybody','nobody',
  'people','person','persons','children','men','women',
]);

// 3. Conventional agent that speaks (BRIEF 019 §3.3). A text reads. Closed class
//    of things whose function is to carry words. It is licensed only for the
//    verbs of saying this body checks: "read" is the only one of read, say, warn,
//    show and tell that is in ANIMATE_VERBS, so no other verb can fire on a text
//    today. Licensing more verbs would widen the gate, which BRIEF 019 does not.
const TEXT_AGENTS = new Set([
  'line','page','text','script','sign','notice','label','letter','email','message',
  'article','report','book','headline','map','chart','table',
]);
const TEXT_AGENT_VERBS = new Set(['read']);

// 2. Passive (BRIEF 019 §3.2). Structural, with no vocabulary of its own: the
//    surface subject of a passive is the patient, so pairing it with the verb
//    reads the sentence backwards. The agent is the noun in the "by" phrase; when
//    no agent is stated there is no selectional claim this body can test.
const BE_FORMS = new Set(['be','am','is','are','was','were','been','being']);
function passiveAt(tags, i) {
  if (tags[i].pos === 'VBN') return true;
  return i > 0 && BE_FORMS.has(tags[i - 1].word) && tags[i].pos === 'VBD';
}
function byPhraseAgent(tags, i) {
  for (let k = i + 1; k < tags.length; k++) {
    if (CLAUSE_BREAK.has(tags[k].word)) return -1;
    if (tags[k].word === 'by') {
      for (let m = k + 1; m < tags.length; m++) {
        if (['NN', 'NNS', 'NNP', 'NNPS', 'PRP'].includes(tags[m].pos)) return m;
        if (CLAUSE_BREAK.has(tags[m].word) || ['VBZ', 'VBD', 'VBP'].includes(tags[m].pos)) return -1;
      }
      return -1;
    }
    if (['VBZ', 'VBD', 'VBP'].includes(tags[k].pos)) return -1;
  }
  return -1;
}
const ANIMATE_ROOTS = ['organism', 'person', 'animal', 'living_thing'];
// A finite predicate has a subject. Participles and imperatives do not, so the check
// does not treat "time to sleep", "the reading corner" or "please walk me through" as
// predicates of their nearest noun. wink-pos-tagger tags the irregular past "drank"
// and "sang" as NN; the IRREGULAR table is the authority for those forms.
const FINITE_VERB = new Set(['VBZ', 'VBD', 'VBP']);
// A noun is the subject of the verb only when no clause boundary stands between them.
const CLAUSE_BREAK = new Set(['and','but','or','so','yet','because','although','while','if','when','before','after','that','which','who','whom','whose','where','whether','then','please']);
function clauseBreaksBetween(tags, from, to) {
  for (let k = from; k < to; k++) if (CLAUSE_BREAK.has(tags[k].word)) return true;
  return false;
}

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
  if (IRREGULAR[word]) return IRREGULAR[word];
  for (const suf of ['ing', 'ed', 'es', 's']) {
    if (!word.endsWith(suf) || word.length <= suf.length) continue;
    const stem = word.slice(0, -suf.length);
    if (ANIMATE_VERBS.has(stem)) return stem;
    if (ANIMATE_VERBS.has(stem + 'e')) return stem + 'e';
    // shrugged -> shrugg -> shrug; stopped -> stopp -> stop
    if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2] && ANIMATE_VERBS.has(stem.slice(0, -1))) return stem.slice(0, -1);
    // cried -> cri -> cry; buried -> buri -> bury
    if (stem.endsWith('i') && ANIMATE_VERBS.has(stem.slice(0, -1) + 'y')) return stem.slice(0, -1) + 'y';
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
    const irregular = Object.prototype.hasOwnProperty.call(IRREGULAR, tags[i].word);
    if (!FINITE_VERB.has(tags[i].pos) && !irregular) continue;   // a participle or imperative has no subject
    if (i > 0 && tags[i - 1].word === 'to') continue;             // "time to sleep" is not a predicate of "time"
    const verb = verbLemma(tags[i].word);
    if (!verb) continue;
    positions++;
    let j;
    if (passiveAt(tags, i)) {
      // The agent is in the "by" phrase. No agent stated: no claim to test.
      j = byPhraseAgent(tags, i);
      if (j < 0) continue;
    } else {
      // Subject: nearest noun or pronoun before the verb, skipping determiners and adjectives.
      j = i - 1;
      while (j >= 0 && !['NN', 'NNS', 'NNP', 'NNPS', 'PRP'].includes(tags[j].pos)) j--;
      if (j < 0) continue;
      // A noun in an earlier clause is not this predicate's subject ("...her schedule, so think...").
      if (clauseBreaksBetween(tags, j + 1, i)) continue;
    }
    const subj = tags[j].word;
    if (tags[j].pos === 'PRP') {
      if (!ANIMATE_CLASS.has(subj)) hits.push({ type: 'selectional', subject: subj, verb });
      continue;
    }
    const lemma = subj.endsWith('s') && !isAnimateNoun(subj) ? subj.replace(/s$/, '') : subj;
    // 1. A pronoun or collective is animate by definition.
    if (ANIMATE_CLASS.has(subj) || ANIMATE_CLASS.has(lemma)) continue;
    // The metaphor exclusion: an agent by convention is not an inanimate agent.
    if (CONVENTIONAL_AGENTS.has(subj) || CONVENTIONAL_AGENTS.has(lemma)) continue;
    // 3. A text is allowed to speak, for the verbs of saying only.
    if (TEXT_AGENT_VERBS.has(verb) && (TEXT_AGENTS.has(subj) || TEXT_AGENTS.has(lemma))) continue;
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
