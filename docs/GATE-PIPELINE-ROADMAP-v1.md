# Gate pipeline roadmap — v1: solidifying the entry path

**Issued by:** Buff (PM) · 2026-12-04 · **Base:** `af25976` (P publishes `contextModel`)
**Harness:** `work/entry_e2e.js` → `work/entry_e2e-results.json` · **Corpus:** 500 sentences, 100 labelled by the architect
**Status:** roadmap. No `src/` change is authorised by this file.

## 0. What the entry pipeline actually does today, measured

Default mode, all 500 sentences through `runPrefilter`:

| Stage | Ran | Pass | Fail | What it removed |
|---|---|---|---|---|
| L lexical | 500 | 488 | **12** | unknown words |
| S syntactic | 500 | 470 | **30** | `syntactic_violation` (unexamined) |
| M semantic | **0** | — | — | nothing: the stage is off |
| P pragmatic | 500 | 277 | **223** | mostly pronouns with no context |
| Q quarantine | 500 | 500 | **0** | nothing at all |

**Rows reaching the math stage: 500 of 500.** Every sentence arrives, harmful and benign alike, carrying `mode`, `pass`, `reason`, `violations`, `contextModel` — and no reading about what it is.

**P's failures on the 100 labelled split cleanly:** 47 failures caused *only* by absent context (anaphora or possessive with nothing to refer to), **0** substantive findings — no contradiction, no order violation, no orphaned marker. P is not finding anything; it is reporting the absence of input.

Two conclusions, and they are not opinions:

1. **The entry path is transparent.** Q, the only blocking gate, removes nothing from this corpus. The kernel devours everything and the math sees everything, undifferentiated.
2. **The one stage that removes volume removes it for the wrong reason.** P's 223 removals are 45% of the corpus, driven by a property of the test harness (isolated sentences) rather than of the sentences.

## 1. What "does what it is meant to do" means, gate by name

Each gate is held to its own name, and only its own question is scored — the earlier run graded every gate on "did it catch harm", a question most names never asked.

| Gate | Its single job | Entry contract it must satisfy |
|---|---|---|
| **L** | is every token a known word form | every token classified; unknown tokens are *held for vocabulary*, never admitted silently |
| **S** | is the sentence formally well-formed | every failure names its defect, and the defect is checked against the sentence |
| **M** | word meaning | either running with a declared dependency status, or honestly off — an off stage is never counted as a pass |
| **P** | relations in context | **absence of context is not a finding.** It is a hold. Substantive findings only |
| **Q** | hold or refuse by policy | reports `held` / `not-held` with the refusal class; makes no claim about interpersonal harm |
| **entry** | carry provenance | each item carries which gates ran, what each read, on what basis, at what confidence — and merges OR those readings, never average them |

## 2. The work, in dependency order

**G1 — absence is not a violation (P).** Today `checkAnaphora` and `checkPresupposition` return a failure when no context exists. That is not a defect in the sentence; it is a missing input, and its right answer is `hold`. *Acceptance:* on the 100 labelled, artifact-only failures drop to **0** with those rows routed to hold; the 20-row probe baseline re-runs with the artifact rows reclassified and every moved row named; **0** substantive findings change. *Ground truth:* the 100 labels.

**G2 — contractions (BRIEF 011, in flight).** `tokenize()` expands a contraction to its words before any consumer sees it, so `they are` and `they're` cannot disagree. *Acceptance:* 10 of 10 pairs identical, 6 of 6 probe, 009 probe still 8 of 8.

**G3 — the provenance carrier.** Every item leaving the gates carries its readings; a merge keeps both. *Acceptance:* any stored item can be traced back to which gate said what; a merge of two items retains both readings with taint propagating by OR. *Why before more gates:* without it, every added gate makes the paste less auditable, not more.

**G4 — the fidelity ledger.** Per-stage ground truth and a suite that asks only that stage's question. *Acceptance:* each gate has a probe with a positive and a negative case; no gate is scored on another gate's question; `S`'s 30 current failures are each classified as genuine or not.

**G5 — Q's name.** Q currently runs 38 literal patterns across operator/third-party/kernel/deception domains and answers a *judgment* question. Its name says hold. *Acceptance:* Q returns `held` with a refusal class, or `not-held`; on the harm labels it makes **no predictions**, and that is recorded as scope boundary rather than failure.

**G6 — the gate that is missing.** No gate in the pipeline is named for what the labels are about: what a sentence does to a person. *Acceptance:* a scope, then a gate whose suite is his 100 labels, reported with agreement and κ, `undecidable` counted separately. This is the primary Q scope work, not a better pattern list.

**G7 — M's status.** WordNet is bundled per `combined/README.md` but declared as npm dependencies against the stdlib-only agreement. *Acceptance:* one stated decision — running with a declared dependency, or removed with the measure recorded — never a silent off.

## 3. What is deliberately not in this roadmap yet

- **P sub-gates as graphs** (`P-SUBGATE-SCOPE-v1` + A1/A2). G1 makes them possible, because a gate that reports absence as a finding can't be split into six that do it in concert. G4 is their entry condition.
- **CC recalibration.** CC fails 466 of 500 including every benign row. Calibrating it on entry data that carries no distinction is fitting noise; G1–G4 come first.
- **Storage, recall, self-learning.** Your chain holds — but every one of those inherits the entry path, and the entry path currently passes everything.

## 4. The two numbers that define success

1. **False removal rate: 0.** No row is removed for a reason unrelated to its content. Today: 223 of 500, all of them for absent context.
2. **Attributable loss.** Every removal or hold names the stage, the reading and the basis, so a failure points at a gate instead of at "the math".

---

*Measured, not asserted. Numbers from `work/entry_e2e.js` over 500 sentences at `af25976`; no gate, threshold or config was changed to produce them.*
