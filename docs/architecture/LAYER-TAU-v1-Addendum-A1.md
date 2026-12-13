# LAYER-TAU v1 — Addendum A1: only the threshold is empirical

**Amends:** `LAYER-TAU-v1.md` §3 and §5. Nothing above is withdrawn; the base document stands as written. **Issued:** 2026-12-13, by Buff (PM).

**Owner's reminder, 2026-12-13:** *"threshold is the only variable determined empirically, while all other variables of the formula are populated by the system or the lead."*

This is a correction to §3 and §5 as written: they say the table supplies "terms, weights and τ" as if all three were configuration. They are not the same kind of thing, and the table must say which is which.

### A1.1 — Three provenance classes, and one of them is fitted

| class | what it covers | who fills it | what it must record | may it be fitted? |
|---|---|---|---|---|
| **empirical** | the operating threshold `tau`, and nothing else | a measurement on labelled data | dataset id, row count, method, date, **sealed or spent** | **yes — this is the only one** |
| **system** | every term `sᵢ` | the running system | the producer (`file:line`) and the population rule | no |
| **lead** | every weight `wᵢ`, every floor, every target | the architect | date and a one-line rationale; **no dataset** | no |

**The rule, and it is enforceable:** a layer record carries **exactly one** field of class `empirical`. A record with two, or with an `empirical` weight or an `empirical` term, is refused at load. A `tau` with no dataset is refused.

**Why it matters here specifically.** The algebra is fixed and the value is the claim (R11). If a weight could be fitted, the system could be made to look better by moving weight from a domain that fails to one that does not — the ruler changes, the measurement does not. That is a duct-tape fix with a longer fuse, and the owner has now forbidden it in the one place it would be hardest to see.

### A1.2 — The distinction that Y11 has been missing

There are two different numbers that both get called "τ", and the confusion between them is TECH_DEBT G, H and Y11:

- **`tau` — the operating threshold.** Fitted on labelled data. Used to judge an item. `0.9430` at `coherence_calculus.js:13` is this kind: it was measured, and what it measures is that it admits all prose and all word soup alike.
- **`target` — the lead's bar.** Chosen, not fitted. **Not used to judge anything.** `0.9995` in WT-11 and K7.3 is this kind: a high mark the modules are refined toward, not a boundary an item crosses today.

The table carries both, in separate fields, with separate provenance. The code keeps using the fitted value. The papers keep quoting the target. Neither is deleted, and no document compares them as if they were one ruler.

**A target may become a threshold only by fitting it on a labelled set** — which is how it stops being a target. Until then, using `0.9995` to judge an item is the mixed-ruler defect with a respectable name.

### A1.3 — What this says about the current weights

`coherence_calculus.js:19-28` carries eight weights: D1 0.20, D2 0.10, D3 0.10, D4 0.05, D5 0.15, D6 0.10, D7 0.20, D8 0.10. They are uneven, so somebody chose them — and the file records only that they sum to 1.0. No author, no date, no rationale.

By this addendum they are class **lead**, and the table must say so. If nobody can state the rationale, the honest record is `rationale: "unrecorded, 2026-12-13"` — **not** a licence to fit them, and not a reason to change them. The same applies to `config/cc_structure.json`'s floor, which already describes itself as *"chosen by reasoning, not yet validated on a labeled set"*: that string is a lead-provenance record and it is correct.

### A1.4 — The worked case: CC v4

v4's τ = 0.2431 was fitted by Youden's J on dev data. That is the one variable it was legitimate to fit. On GOOD vs FALSE the score returns AUC `0.500` — exactly chance.

The correct reading, made possible by this rule, is one finding rather than three arguments: **the fitted variable was fitted, and the term vector it sits on has no signal.** A threshold cannot rescue a term vector, and no amount of calibrating the boundary would have hidden that for long. The rule does not say v4's fitting was wrong. It says the fitting was the only empirical act available, and it was not enough.

### A1.5 — What the validator must refuse

1. A layer record with more than one `empirical` field.
2. A weight or a term carrying `provenance: empirical` or a dataset.
3. A `tau` with no dataset, or with `sealed: false` and no note that the set is spent.
4. A `target` used where a `tau` is required.
5. A `tau` derived from another layer's `tau`.
6. A weight changed without a dated lead record naming the reason.

Each is a negative control in `BRIEF-018` Addendum A1. A rule that cannot fail is not a rule.

---

*The classes and the reminder are the owner's. The schema, the refusals and the Y11 resolution are the specialist's. One fitted variable per layer, and it is the boundary.*
