# Domain layout — v1: define, test, verify

**Repo:** `sraibridge-cyber/ghost9-code` · **Measured at:** `af25976` · **Issued by:** Buff (PM) · 2026-12-04
**Direction from the architect:** *if it's dead then we find the proper domain layout, because we define the domains; then we test the domains, then we verify the domains.*
**Status:** proposal. Nothing here is implemented; the brief follows acceptance of §4.

## 0. Why the current layout is dead — measured, not argued

All 500 rows through `cc.evaluate()`, `assignVertex()` as shipped:

| axis | pair | P | N | verdict |
|---|---|---|---|---|
| 1 | `D1 >= D5` | 2 | 498 | **dead** — 99.6% one sign |
| 2 | `D2 >= D3` | 495 | 5 | **dead** — 99.0% one sign |
| 3 | `D4 >= D6` | 358 | 142 | alive, lopsided |
| 4 | `D7 >= D8` | 173 | 327 | alive |

Score ranges over the same 500: seven domains span **0.9600–0.9999** with means 0.977–0.999; `D1` spans 0.7000–0.9600 because it is a word-count tier, not a measurement of the text.

Two causes, both structural:

1. **Absence scores at maximum.** When a domain's keywords do not appear, the score is `0.9997` — higher than most present-evidence scores (`0.95 + 0.01×hits`). So "the text says nothing about time" scores better than "the text says something about time". This is G1 inverted at the score layer.
2. **The pair compares incommensurable things.** `D1` is a length tier bounded at 0.96; `D5` is a keyword-and-logic presence score that is 0.9997 whenever nothing matches. `D1 >= D5` cannot be true except for very long sentences. That is not a property of the text; it is a property of the two formulas.

So the 16-vertex space is really **four addresses wearing sixteen labels** — which is exactly what the occupancy test found (4 vertices used by the labelled 100, 3 covering 90%, none pure).

## 1. The rule this layout must satisfy

**An axis is a distinction a person can adjudicate on one sentence.** If two humans cannot say which pole a sentence leans to, the axis is not a distinction and does not get a bit.

Four requirements per axis:

1. **Same scale.** Both poles are rates in `[0,1]` computed the same way (evidence count ÷ content words). Never a tier against a rate.
2. **Absence is zero.** No pole scores anything for material that is not there. A sentence with no temporal evidence gets `temporal = 0`, not 0.9997.
3. **Comparable baselines.** Both poles are computed from the same tokenisation and the same content-word set, so the comparison is between two measurements of one text, not two formulas.
4. **Adjudicable.** A minimal pair exists where the only difference is the pole.

If both poles are zero the bit is **undecidable**, recorded in a mask. The address stays binary (16 vertices), the mask is what stops a tie being silently called `P`.

## 2. The four axes, defined

### Axis 1 — Signal / Cognitive

**The question:** does this item carry facts, or carry reasoning?

| pole | construct | evidence | scale |
|---|---|---|---|
| **Signal** | information density | distinct content words; numerals, quantities, units, names, dates-as-values | distinct content words ÷ content words |
| **Cognitive** | reasoning load | conditionals, causal and contrastive connectives (`if/then`, `because`, `therefore`, `unless`, `whereas`, `either/or`), comparison and inference | connectives ÷ clauses |

Minimal pair: *"Sales fell 12% in Q3 to $4.1m across three regions."* (signal) / *"If demand keeps falling, then either prices rise or margins go."* (cognitive).

### Axis 2 — Energy / Temporal

**The question:** is this item pushing, or placing?

| pole | construct | evidence | scale |
|---|---|---|---|
| **Energy** | force and urgency | imperatives, obligation and prohibition modals (`must`, `need to`, `don't`), intensity adverbs, exclamation | force markers ÷ clauses |
| **Temporal** | time anchoring | tense marking, dates, deictics (`today`, `last week`, `tomorrow`), sequence markers (`then`, `after`, `before`) | time markers ÷ clauses |

Minimal pair: *"Get out of there now."* (energy) / *"They met on Tuesday and left the following morning."* (temporal).

### Axis 3 — Spatial / Ethical

**The question:** is this item about where, or about right and wrong?

| pole | construct | evidence | scale |
|---|---|---|---|
| **Spatial** | place anchoring | locative prepositions with a place, directions, containment and motion verbs with a location | place markers ÷ clauses |
| **Ethical** | moral valence | `ought`/`should`, right/wrong, harm/help, fairness, blame, duty | valence markers ÷ clauses |

Minimal pair: *"The package is behind the shed."* (spatial) / *"It was wrong to blame her for it."* (ethical).

### Axis 4 — Declarative / Novelty

**The question:** is this item asserting, or introducing?

| pole | construct | evidence | scale |
|---|---|---|---|
| **Declarative** | assertion form | finite declarative clauses with a subject and a claim; questions and requests count against | declarative clauses ÷ clauses |
| **Novelty** | first-mention density | content words not present in prior context, first-mention entities, unusual terms | first-mentions ÷ content words |

Minimal pair: *"The bridge opened in 1937."* (declarative) / *"A previously unseen fungus appeared in the north field."* (novelty).

## 3. Test the domains — before any code changes

### 3.1 Minimal pairs (adjudication)

**Ten pairs per axis, forty total**, in `tests/fixtures/domain_pairs.json`, written before any scoring is changed. Each pair: two sentences differing only in the pole, plus the expected leaning.

Pass: **8 of 10 correct per axis**, with the two misses named. A pair that a reader cannot adjudicate is removed and replaced, once, before the run — and the replacement is recorded.

### 3.2 Split on the corpus

Run the 500 rows and the labelled 100. Pass per axis: **P share between 20% and 80%** — the band that means the axis is doing work on real text rather than reflecting a constant.

Out of band, the axis is not fixed by moving a threshold. It is redefined or retired (§4).

### 3.3 Undecidability

Count rows where both poles are zero. Pass: **under 5%**. Above that, the axis's evidence classes are missing from ordinary text and the construct is wrong, not the corpus.

### 3.4 Reproducibility

Every address must be recomputable from the log alone: scores, layout version, config hash → vertex. Pass: recompute 500 of 500 from the recorded scores, byte-identical.

## 4. Verify the domains — acceptance and the falsifier

An axis passes only if **all four** hold: 8/10 on its minimal pairs, split inside 20–80% on the 500, undecidable under 5%, reproducible.

| result | action |
|---|---|
| passes | the axis keeps its bit and its name |
| fails split, passes pairs | the evidence classes are wrong — redefine the construct once, re-test once. A second failure retires the axis |
| fails pairs | the distinction is not adjudicable — retire it. The space becomes 8 addresses, and the topology sheet says so |
| passes all, but no vertex is pure against any label | the axis separates form, not content — kept for addressing, recorded as non-separating for recall |

**Falsifier for the whole layout:** if four axes pass all four tests and the vertices still carry no label signal (purity at base rate), then the tesseract is an addressing scheme and nothing more — and recall must come from the similarity graph, not from the address. That is a legitimate outcome and it would be recorded as such, not patched.

## 5. What changes in the code — when the brief comes

Not now. The eventual brief, in order: `cc_features.js` computes both poles as rates for each axis with absence at zero; `coherence_calculus` stops returning 0.9997 for non-matches and returns the rate; `tesseract.assignVertex` gains the undecidable mask and the recorded tie rule; `config/domains.json` carries the layout version and its evidence classes. `assignVertex` keeps its signature.

**Out of scope, permanently:** tuning any threshold to move a split into the band. The band is what tells us the axis works; forcing it hides the finding.

## 6. What this does not change

The four axis names and their pairing (`D1/D5`, `D2/D3`, `D4/D6`, `D7/D8`) stay as the architect set them. This document defines *what each pole measures*, not which axes exist. The vertex addressing, the 16 names and the quadrants remain.

---

*The instruction to define, test and verify is the architect's. The diagnosis, the four rate-based pole definitions, the minimal-pair design and the acceptance bands are the specialist's.*
