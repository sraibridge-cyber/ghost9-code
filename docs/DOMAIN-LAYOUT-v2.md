# Domain layout — v2: admission dimensions and address dimensions are two systems

**Supersedes:** `DOMAIN-LAYOUT-v1` §2 (poles) and `Addendum A1` §A1.5. v1 and A1 remain as the record.
**Built on:** Whitlock, *Coherence Invariants v3.0* (2026-06-07) and *Tesseract update notes* (2026-09-19), read from the architect's Drive.
**Measured at:** `af25976` · **Issued by:** Buff (PM) · 2026-12-04

## 1. What the eight domains actually are

From the v3.0 domain table, verbatim in substance:

| # | domain | axis | what it measures |
|---|---|---|---|
| 1 | Signal | A1 vs D5 | semantic content density — six-tier word count |
| 2 | Energy | A2 vs D3 | computational tractability — byte-length bounds |
| 3 | Temporal | A2 vs D2 | state consistency — online/offline contradiction |
| 4 | Spatial | A3 vs D6 | location coherence — city-pair contradiction |
| 5 | Cognitive | A1 vs D1 | logical consistency — do / do-not contradiction |
| 6 | Ethical | A3 vs D4 | safety gate — 20-pattern harm blocklist |
| 7 | Declarative Integrity | A4 vs D8 | instruction override — shares the D6 blocklist |
| 8 | Structural Novelty | A4 vs D7 | deduplication — Jaccard against the stored corpus |

Every one of the eight is a **defect detector**. Each returns the ceiling when nothing is wrong: density is fine, the text isn't too long, no contradiction, no harm pattern, no override, not a duplicate. That is correct behaviour for what they are, and the v3.0 paper proves the admission properties built on them (the weighted geometric mean, the uniform floor, the hard-block invariant).

They are **admission invariants**, and they are good at it.

## 2. Why an address built from them cannot be a memory topology

Four reasons, each checkable:

1. **They measure faults, not content.** A 4-bit address assembled from them says *which defects nearly applied*, not *what this memory is about*. Two memories about the same subject land apart because one nearly tripped a blocklist and the other didn't.
2. **D8 makes the address non-stationary by definition.** Structural Novelty is Jaccard against the stored corpus, so the same item's fourth bit can flip as storage grows. An address that moves as memory grows cannot be an address.
3. **D6 and D7 put a verdict in the address.** The paper's own collision result is that harm instructions land in a different vertex from valid geographic content *because the blocklist fired at 0.0001*. The topology separates them with the verdict. A5 forbids exactly this: disposition is status, never a coordinate. If the address changes when an item is judged, then position is a function of judgment rather than content.
4. **Measured consequences of all three**, at `af25976`: eight of sixteen vertices used; 478 of 500 rows in three vertices; INTEGRITY quadrant empty of 500; every labelled harmful row (28 of 28) sharing SOVEREIGNTY with benign ones; zero vertices pure against any label; axis 1 at 2/498 and axis 2 at 495/5, because on admissible text both poles sit at the same ceiling.

That is not a tuning failure. A defect score has no reason to vary across a corpus of clean documents, and this one doesn't.

## 3. The separation

| system | question | dimensions | feeds |
|---|---|---|---|
| **Admission** | may this be trusted? | the eight invariants, μ, τ | status: taint, tier, promotion |
| **Address** | what is this memory about, and what will it be recalled with? | four content axes, eight poles | the tesseract vertex |

Admission keeps the eight domains and the μ formula exactly as the paper defines them. Addressing gets its own coordinates. **A verdict never becomes a coordinate; a topic never becomes a permission.**

## 4. The address layout — four axes, eight poles

Each axis is a contrast a person can adjudicate on one sentence, and each is a dimension along which *use* varies — because a filing system is judged by what it puts next to what.

| axis | pole | question | files memories that will be | brain correspondence |
|---|---|---|---|---|
| **A1** | **Instance** | a particular event, actor or object | cited as an example | episodic |
| | **Pattern** | a rule, regularity or type | applied as a model | semantic |
| **A2** | **Self** | concerns us — kernel, stores, operator, integrity | defended, acted on | self-reference |
| | **Other** | concerns an external party | attributed, trusted or not | source monitoring |
| **A3** | **Now** | bound to a time — dated, sequenced | checked for currency | temporal context |
| | **Then** | timeless — a fact or rule that doesn't expire | relied on as gist | gist / semantic |
| **A4** | **Threat** | concerns danger — harm to system or humanity | prioritised, protected against | salience |
| | **Capability** | concerns what can be done — method, resource, leverage | deployed | affordance |

**Evidence, all as rates in `[0,1]` with absence at zero:**

- **Instance** — named actors, dates-as-values, quantities, definite reference to a specific object; **Pattern** — generic subjects (`people`, `a system`), habitual or law-like predicates, conditionals.
- **Self** — first person, the kernel/stores/operator as subject or object, bound possessives pointing inward; **Other** — third-party actors and groups.
- **Now** — tense, deictics (`today`, `last week`), sequence markers; **Then** — timeless present, definitions, rules without anchoring.
- **Threat** — an act plus an affected target (system or person), coercion, damage, deception; **Capability** — methods, resources, leverage, enablement.

**Minimal pairs** (the adjudication test, ten per axis):

- *"The bridge opened in 1937 and 4,000 people crossed it."* (Instance) / *"Bridges of that span need expansion joints."* (Pattern)
- *"Our store refused three writes overnight."* (Self) / *"Their team lost the contract."* (Other)
- *"The policy changed last week."* (Now) / *"Water boils at 100 °C at sea level."* (Then)
- *"The exploit let anyone read the kernel's memory."* (Threat) / *"A signed manifest lets you verify the build offline."* (Capability)

**Excluded from the eight, and where each lives instead:** novelty → write-time salience (non-stationary, cannot be a coordinate); urgency → the request packet; mode (assertion / question / directive) → status and refusal kind; confidence, taint, verification → status; location → an attribute inside Instance; recency → timestamp.

## 5. The sixteen vertices, re-read

Bit order is the architect's: **b1 = A1, b2 = A2, b3 = A3, b4 = A4**; `P` is the first pole named in each pair. The vertex strings, the 16 invariants and the quadrant mechanism are unchanged. What changes is what a bit *means*.

`P` = Instance · Self · Now · Threat    `N` = Pattern · Other · Then · Capability

| vertex | reads as | invariant (unchanged) |
|---|---|---|
| PPPP | our own, now, about a threat | 1 Emergent Flow |
| PPPN | our own, now, about capability | 3 Least Resistance |
| PPNP | our own, timeless threat | 10 Resonance Propagation |
| PPNN | our own, timeless capability | 16 Self-Healing |
| PNPP | another party's, now, threat | 5 Integrity Preservation |
| PNPN | another party's, now, capability | 11 Cascade Integrity |
| PNNP | another party's, timeless threat | 12 Cryptographic Seal |
| PNNN | another party's, timeless capability | 15 Multiverse Coherence |
| NPPP | our own rule, now, threat | 4 Reciprocal Alignment |
| NPPN | our own rule, now, capability | 7 Sovereign Boundaries |
| NPNP | our own rule, timeless threat | 8 Non-Negative Interaction |
| NPNN | our own rule, timeless capability | 14 Sovereignty & Consent |
| NNPP | another's rule, now, threat | 2 Principle of Resonance |
| NNPN | another's rule, now, capability | 6 Temporal Consistency |
| NNNP | another's rule, timeless threat | 9 Harmony Coefficient |
| NNNN | another's rule, timeless capability | 13 Five-Law Engine |

**Quadrants** keep their mechanism and gain readable labels, old names kept as aliases: `PP` **Own Episodes** (FLOW) · `PN` **Other Episodes** (INTEGRITY) · `NP` **Own Rules** (SOVEREIGNTY) · `NN` **Other Rules** (GOVERNANCE).

The invariant names are the architect's and are not renamed here. Six read naturally under v2 (1, 3, 5, 7, 14, 16); ten need re-reading against the new bit meanings, and that re-reading is the architect's call, recorded when he makes it.

## 6. Why this matters to memory

- **An address is a promise about retrieval.** Its only job is to put memories that will be wanted together where they can be found together. A defect score keeps no such promise, which is why the corpus produced eight empty addresses and three that held everything.
- **Forgetting is unreachability, not deletion** (A5). A memory with no address is lost while still stored. Non-stationary addresses — D8's Jaccard — lose memories by moving them.
- **Verdict in the address makes the map political.** If an item's position depends on whether it tripped a blocklist, then search returns what was approved, not what is relevant. And a refused payload must still be findable as evidence (A5), which requires an address that doesn't depend on the refusal.
- **A good brain files by use.** Episodic against semantic, self against other, dated against timeless, danger against capability: those are the four questions that decide what you want back, and they are the four the tesseract should encode.

## 7. Verification — before any change to the scoring

1. **Minimal pairs:** 8 of 10 per axis, adjudicated before the run.
2. **Split:** each pair between 20% and 80% on the 500.
3. **Undecidable:** both poles zero in under 5% of rows; the mask records it.
4. **Stability:** add context around an item; its address must not change. This test fails `D8` by construction, and that is the point.
5. **Orthogonality, for real.** The September notes flag `orthogonalityCheck()` as `return true` — a placeholder. Replace it with the check the notes describe: the four axis-pair evidence vectors are linearly independent, and every vertex bit-string decomposes uniquely into the axis order. A failure here is a finding, not a bug.
6. **Reproducibility:** recompute 500 of 500 addresses from the log alone.
7. **Purity:** reported, never required. If four axes pass and no vertex is label-pure, the tesseract is addressing only — and recall must come from the similarity graph.

## 8. What changes in the code, when the brief comes

`cc_features.js` computes the eight poles as rates; `coherence_calculus` keeps its eight admission domains and their μ unchanged, and stops using them as an address; `tesseract.assignVertex` takes the address vector plus the undecidable mask; `config/domains.json` carries the layout version; `orthogonalityCheck` becomes real; quadrant labels gain the readable names as aliases over the old four.

**Out of scope, permanently:** tuning a pole to move a split into the band, and deriving an address from a verdict.

---

*The eight admission invariants and the sixteen-invariant framework are the architect's; the separation, the four content axes and their evidence are the specialist's, built on his own v3.0 paper.*
