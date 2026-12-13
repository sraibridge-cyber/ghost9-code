# LAYER-TAU v1 — Addendum A2: the variables have a determination procedure

**Amends:** `LAYER-TAU-v1.md` §3, §4 and §5, and `LAYER-TAU-v1-Addendum-A1.md` §A1.1. Nothing is withdrawn; A1's three provenance classes stand as written.
**Issued:** 2026-12-13, by Buff (PM). **Cause:** `VARIABLE-DETERMINATION-v1.md`, written after reading the owner's four CC/SS documents from Google Drive.

## A2.1 — A1's table was right about the classes and thin about the fields

A1 gave each term two fields: a producer and a population rule. v4 §3 requires more, and the requirement is testable:

> *"Each scoring function MUST define raw inputs and units, transformation, direction, edge cases, saturation/floors/ceilings, and treatment of invalid or missing observations. Higher scores MUST consistently mean better performance for the construct being scored."*

So a `system`-class term entry carries **seven** fields, not two:

| field | example shape |
|---|---|
| `inputs` | raw inputs and units — `[tokens:count, sentences:count]` |
| `transformation` | how inputs become a score — `tier lookup, 6 bands` |
| `direction` | `higher_is_better` — and the same for every term in the layer |
| `edges` | `0 tokens → status MISSING, not 0.0` |
| `saturation` | floors and ceilings, with the value and who chose it |
| `missing` | one of `OBSERVED | MISSING | STALE | INVALID | CONFLICTED | UNVERIFIED` |
| `producer` | `src/coherence_calculus.js:NN` |

**A term entry with fewer than seven fields is refused at load.** A tier count with no `direction` field reads as a measurement of coherence; with the field, it reads as a count.

## A2.2 — Missing is a status, never a number

v4 §5: *"A genuine score of zero is not the same as missing data. Missing, stale, invalid, conflicted, and unverified observations MUST be represented as distinct statuses, not silently converted to zero, one, or a neutral value."* And: *"Implementations MUST NOT silently omit missing dimensions and renormalize remaining weights."*

Consequences for the table and the code:

1. `mu = 0.943` at `merkle_bonsai.js:35` and `:119` is a neutral value substituted for a missing observation. It is refused by this addendum, and its replacement is the status `MISSING`, which the layer reports.
2. When a weighted term is missing, the layer's `mu` is **not** recomputed over the remaining terms. It is reported with the missing term named, and the verdict is `UNKNOWN`. Renormalizing is the quiet version of the same defect.
3. `μ` itself is never a stored field in any layer record. It is calculated, reported at full precision (v4 §13), and never read back as an input. A stored `mu` is a calculated value that has changed class without anyone deciding it should.

## A2.3 — The recursion has an equation

v4 §10:

```
μ_g      = Π_j s_gj^{v_gj}
μ_parent = Π_g μ_g^{W_g}
w_gj     = W_g · v_gj
```

The parent is the weighted geometric mean **of its children's aggregates**, and the flattened computation is equal to the nested one when the hierarchy partitions the dimensions. v4 §15.7 makes that equality a conformance property, **hierarchy equivalence**.

This is stronger than "the same operator at every level", which is what the base document said. It means a layered configuration can be checked against a flat one and must agree, and it means the memory layers cannot be bolted on as separate scales: if they are nested, the nesting is arithmetic.

**The test that can be run on the code we have:** group the eight domains into two parents, compute the parent μ from the two child μ's, and compare it with the flattened eight-weight computation. Equal to full precision or the claim is decorative.

## A2.4 — Two document conflicts, named and not silently resolved

| conflict | texts | ruling here |
|---|---|---|
| how τ is set | guide: *"Run high-quality samples … Set τ where the system should pass"* | v4 §6 governs: five-part calibration, and *"Score clustering alone cannot determine an acceptable threshold"* |
| `0.9995` as a default | guide: *"For safety-critical systems: τ = 0.9995"* | v4 §6: *"A value such as 0.9995 is not inherently safety-critical."* It is a `target`, per A1.2 — or a default, labelled as one |
| `HR = μ × CH` | Senior Report appendix defends it as a second authority; v4 §8 calls it redundant | **unresolved, and the owner's.** The table carries `mu` and the gate result separately, so either reading can be built on top later |

The third is listed because a reader of both documents will ask, and because a table that quietly preferred one would be deciding the owner's question.

## A2.5 — What this changes about the ten stored values

Nothing about their count, and one thing about their reading: the guide's fractal section gives `τ = 0.9430` for a global system with `N = 8` and `τ = 0.9995` for a memory tier. Those are **illustrations in a configuration guide**, not measurements. So `0.9430` at `coherence_calculus.js:13` is not merely an uncalibrated threshold — it is an example value from a document, promoted to a pass boundary in code, where nothing distinguishes an example from a measurement.

That is the whole case for the table in one sentence.

---

*The requirement list is v4's. The seven fields, the refusals and the hierarchy test are the specialist's. A value that came from an example is not a measurement, and the record is what makes the difference visible.*
