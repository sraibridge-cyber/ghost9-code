# BRIEF 018 — Addendum A2: the term record, missing status, and hierarchy equivalence

**Amends:** `BRIEF-018-layer-tau.md` §1 and §3, and `BRIEF-018-Addendum-A1.md` §A1.1 and §A1.5.
**Issued:** 2026-12-13, by Buff (PM). **Cause:** `VARIABLE-DETERMINATION-v1.md` and `LAYER-TAU-v1-Addendum-A2.md`, written from the owner's CC/SS documents.

Nothing else changes. Phase 1 still changes no behaviour. A8 and A9 still decide whether the session was a description or a migration.

## A2.1 — A term entry is seven fields

Each entry in `terms[]` carries `inputs`, `transformation`, `direction`, `edges`, `saturation`, `missing` and `producer`, per v4 §3. Six or fewer is refused at load, by name.

## A2.2 — `mu` is not a field

No layer record stores `mu`. It is calculated, printed at full precision, and never read back. A record with a `mu` key is refused.

## A2.3 — Missing is a status

`missing` takes one of `OBSERVED`, `MISSING`, `STALE`, `INVALID`, `CONFLICTED`, `UNVERIFIED`. When a weighted term is not `OBSERVED`, the layer reports `UNKNOWN` and names the term. It does not renormalize, and it does not substitute a neutral number.

## A2.4 — Three new assertions

Add to the eleven:

12. **Term completeness.** Every `terms[]` entry has all seven fields; a record with a six-field term fails by name.
13. **No stored aggregate.** No record contains `mu`; `aggregate(layer)` returns a value and writes nothing.
14. **Hierarchy equivalence.** For a two-parent grouping of the eight domains, `Π_g μ_g^{W_g}` equals the flattened eight-weight `μ` to full double precision. This is v4 §15.7, run against the code that exists.

## A2.5 — Two new negative controls

- **NC-P4 — the six-field term.** Delete `direction` from one term. The loader must refuse it and name the term.
- **NC-P5 — the stored aggregate.** Add `mu: 0.943` to a record. The loader must refuse it; a run must not read it.

## A2.6 — Acceptance additions

| # | clause | how it is measured |
|---|---|---|
| A15 | every term carries seven fields | probe §3.12 |
| A16 | no record stores `mu`, and `aggregate()` writes nothing | probe §3.13 |
| A17 | nested and flattened aggregation agree to full precision | probe §3.14 |
| A1–A14 | unchanged | — |

## A2.7 — What phase 1 still does not do

It does **not** run the `mu = 0.943` removal. That is phase 2, and A17 must be green first: a nesting test that disagrees is a finding about the domains, and it should be found before the constant is deleted.

---

*The seven fields and the equivalence are v4's. The refusals are the specialist's. Phase 1 describes; phase 2 changes; and no phase stores a calculated value.*
