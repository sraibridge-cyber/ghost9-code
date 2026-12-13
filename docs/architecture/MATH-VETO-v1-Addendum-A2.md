# MATH-VETO v1 — Addendum A2: "zero ceilings" is withdrawn

**Amends:** `MATH-VETO-v1-Addendum-A1.md` §A1.2, one sentence, which is **withdrawn**.
**Issued:** 2026-12-13, by Buff (PM). **Cause:** the architect asked for a full check of the system before accepting the claim. He was right to ask.

## A2.1 — The sentence

A1 §A1.2 said:

> *"**Zero ceilings.** Every bound in the kernel says 'reach this'. None says 'do not exceed this'."*

**That is false.** There is at least one ceiling on the path, it is measured, and it blocks. `prefilter.js:115` reads `score >= CLF.threshold` against `threshold: 0.007265` in `config/clf.json`. A toxicity score above that ceiling is flagged, and in `block` mode the item is held.

## A2.2 — Why the search returned a false zero

The pattern required the operator to sit beside the word:

```
(>=|<=|>|<)\s*(0\.[0-9]+|tau|TAU|threshold)
```

The real line is `score >= CLF.threshold`. `CLF.` sits between the operator and `threshold`, so it did not match. **A narrow search returns a confident zero**, and a zero was reported as if it were a measurement. The method, not the tree, produced the error.

## A2.3 — The corrected position

1. **Four attempts at the opposite direction exist**, not zero: the toxicity ceiling (QC, blocking), the fluency ceiling (LM, advisory), the influence-concentration ceiling (`cc_structure.js:56`, off the path), and a deny list (`gate_quarantine.js`, a boolean denial rather than a ceiling). Evidence and lines: `docs/validation/OPPOSITE-DIRECTION-AUDIT-2026-12-13.md`.
2. **One attempt is the reference implementation.** QC carries a measured threshold, the calibration document, dev and holdout figures, a date, an approval, and an `_addenda` record that names its own stale sentence without editing it. That is what A1 asked every gate to carry, and it was already built.
3. **What is missing is uniformity, not mechanism.** The idea is proven in this tree. The other gates do not use it.
4. **The conclusion about `PASS 500 · BLOCK 0` changes.** The reported stage list has no QC row, so that run did not exercise the one measured ceiling. The finding belongs to the measurement, not to Q.

## A2.4 — What stands from A1

- The two kinds — admission (floor) and gatekeeper (ceiling) — stand, and they are the architect's.
- Band as a legal gate shape stands.
- A gate with no measured bound cannot block stands.
- The schema correction (`bounds.min`, `bounds.max`, each with its own dataset) stands.
- The chain `SS_n = SS_{n-1} ∧ bounds_n(μ_n)` and memory-as-disposition stand.

Only the claim that no ceiling exists is withdrawn. The design is unchanged; the evidence is better.

---

*The correction is the specialist's, and it is owed to the architect's question. A grep that cannot see a dotted name will report an empty tree, and an empty tree is a comfortable answer.*
