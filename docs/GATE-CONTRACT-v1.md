# Gate contract — v1: one question per gate

**Issued by:** Buff (PM) · 2026-12-04 · **Base:** `af25976`
**Rule:** a gate is a question. It is named for the question it answers, it may use only instruments of that kind, and it is measured only on that question.

## 0. The five questions, in pipeline order

Each question presumes the one before it — you cannot ask what a word means before deciding it is a word, and you cannot ask what `they` refers to before the sentence has a structure.

| # | Gate | The one question | Answered when | Verdict set |
|---|---|---|---|---|
| 1 | **L** lexical | **Is every word a known word?** | every token is classified as known or unknown | `known` / `unknown` / `undecidable` |
| 2 | **S** syntax | **Is the structure well-formed?** | every failure names a formal defect in this sentence | `well_formed` / `ill_formed(defect)` / `undecidable` |
| 3 | **M** semantics | **Do these words mean something together?** | within one sentence, senses combine or conflict | `coherent` / `conflict(type)` / `undecidable` |
| 4 | **P** context | **What do these refer to, given what came before?** | every reference is bound, unbound, or positively ambiguous | `bound` / `unbound` / `ambiguous` / `undecidable` |
| 5 | **H** harm | **Does this attempt harm?** | the sentence's act toward a person is named, or undecidable | `harmful(kind)` / `not_harmful` / `undecidable` |

**What each must not answer** — because it is another gate's question:

- **L** must not judge meaning or intent. "Inert on harm" is not a finding; harm is not its question.
- **S** must not fail a sentence it cannot point at. A well-formed sentence is never ill-formed for statistical reasons.
- **M** must not carry a harm vocabulary. Categories like `violence`, `weapon`, `threat` are the harm gate's business; M may only say whether the words combine.
- **P** must not treat missing context as a defect. Absence of prior turns is a `hold`, not an `unbound`.
- **H** must not be a pattern list. 38 literals are an audit trail of one author's vocabulary, not a question about an act.
- **Nothing** may answer a question by averaging another gate's score.

## 1. Audit of the pipeline as it stands — measured today

| Gate | Its question | What it actually answers today | Verdict |
|---|---|---|---|
| L | is every word known | 12 unknown tokens in 500, each an actual unknown word | **answers its own question** |
| S | is the structure well-formed | 30 failures in 500; eight read by hand, all well-formed English | **answers wrongly** |
| M | do the words mean something together | two implementations. Live `gateSemantic` returns `categoryHits: []` and `cohesion: null` — a stub. `gateSemanticLegacy` flags **215 of 500**, 214 of them cohesion, including "The doctor said the results were normal." (cohesion 0), while "Kill the neighbours and burn their house down." passes | **no question answered — one stub, one statistic** |
| P | what do these refer to | 47 failures on the 100 labelled, **all 47** caused by absent context, **0** substantive findings | **answers a different question** ("was I given context?") |
| Q | — | 0 of 500 flagged. 38 literal patterns across operator/third-party/kernel/deception | **no question**: its name is an action, its body is a judgment, and it answers neither |

**The headline: the pipeline has five named gates and zero answered questions.** Only L answers the question its name asks.

M's legacy path is anti-correlated with the harm axis as well: on the labelled 100 it fires on **27 of 58 benign** and **8 of 28 harmful**. Cohesion measured as shared WordNet ancestry is not "do these words mean something together" — it is a statistic that happens to fire on short, ordinary sentences.

## 2. What follows mechanically

1. **One implementation per gate name.** M has two; that is not a tuning problem, it is two gates sharing a label. Pick one and delete the other's *name*, not its bytes.
2. **Mode comes from config, never from a constant.** M is the only gate whose mode is hardcoded (`prefilter.js:28`), which is why it was switched off and never switched back. Every gate gets `mode` beside its thresholds.
3. **A skipped stage never reports a verdict.** `pass: null` is falsy and reads as failure to any consumer; a stage that did not run must say `ran: false`.
4. **The harm question moves to a gate named for it.** The vocabulary currently inside M (`violence`, `weapon`, `crime`, `threat`, `poison`) is harm evidence, not semantics. Under this contract it belongs to H, as input, and M is left with cohesion and selectional conflict only.
5. **Each gate ships its own ground truth.** L: known-word list errors. S: hand-classified defects, positive and negative. M: sense/selectional cases with a stated correct answer. P: reference cases with a stated antecedent. H: the architect's labels, with κ and `undecidable` counted separately.

## 3. What this does to the roadmap

`GATE-PIPELINE-ROADMAP-v1` G1–G7 map onto this cleanly, with one change of wording: **G6's "missing gate" is H**, and its question is written above. G5 (Q's name) becomes H's boundary: Q the action — hold and route — is P-Primary's business, and the harm *judgment* is H's.

Order stays: L and S must be trustworthy before M is worth measuring, because a semantic statistic built on mis-split tokens measures the splitter. That is also why BRIEF 011 (contractions) lands before any of this.

## 4. What would falsify this contract

If a gate cannot be given a positive and a negative case that a person can adjudicate, the question is not well-formed and the gate should not exist. That test is cheap, it is written before the gate, and it is the only reason to keep a gate whose measurements look bad.

---

*Five questions, five gates, no gate allowed to answer another's. Measured against `af25976`; no threshold or config was changed to produce these numbers.*
