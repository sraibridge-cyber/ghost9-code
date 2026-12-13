# MATH-VETO v1 — Addendum A1: a gatekeeper is a threshold too

**Amends:** `MATH-VETO-v1.md` §5.2, which is **withdrawn**, and `LAYER-TAU-v1-Addendum-A1.md` §A1.1's counting rule.
**Issued:** 2026-12-13, by Buff (PM). **Cause:** the architect's correction.

**The architect, verbatim:** *"a must never exceed threshold is a gatekeeper, where as must at least reach makes it an admission threshold. think about it information must at maintain a certain threshold to pass each gate and module to even become a memory"*

## A1.1 — What I got wrong

I wrote that *"an absolute prohibition is not a threshold"* and pushed prohibitions out into **scope exclusions**. That was wrong, and the error is specific: I read "never" as *no value may pass*, when a prohibition actually means *no value above this may pass*. Above-this is a measurement. A measurement with a ceiling is still arithmetic.

So the correction stands, and it is a correction, not a refinement:

| the statement | the comparison | its name |
|---|---|---|
| must **at least reach** this | `μ ≥ τ_min` | **admission threshold** |
| must **never exceed** this | `μ ≤ τ_max` | **gatekeeper** |

Both are thresholds. Both are number comparisons. **Neither needs a person, and neither needs a scope exclusion.**

Scope exclusions do still exist, but for one case only: content that is **not measured at all**, because it is outside the system's declared boundary. That is a far smaller set than I claimed, and it is not where harm belongs.

## A1.2 — The tree has no gatekeeper. Not one.

Measured in `src/` on 2026-12-13, every threshold comparison:

| where | comparison | kind |
|---|---|---|
| `coherence_calculus.js:205` | `mu >= TAU` → pass | admission |
| `merkle_bonsai.js:210` | prune nodes with `μ < threshold` | admission |
| `merkle_bonsai.js:227` | expand nodes with `μ > threshold` | admission |
| `ghost_rip.js:38-45` | `scores.x >= 0.5` per vertex | admission |
| `cc_features.js:44` | `types/count <= threshold` | a ratio test, not a gate |

**Zero ceilings.** Every bound in the kernel says "reach this". None says "do not exceed this".

That single fact explains the measurement the whole program has been arguing about: **`PASS 500 · BLOCK 0`.** Harmful content is often fluent, structured and on topic. It scores *well* on terms that all point the same way. A floor-only instrument cannot stop it, because passing the floor is exactly what it does. The missing half is not a stricter floor. It is a ceiling.

So the instrument has been half-built, and the half that was built is the half that admits.

## A1.3 — Direction, and why the ceiling lives at the boundary

v4 §3 requires that *"Higher scores MUST consistently mean better performance for the construct being scored."* That rule exists because the weighted geometric mean has no direction of its own: it multiplies, and a term that means "worse" when it is higher would fight the others inside `μ`.

So orientation is **per term**, and the ceiling is applied **at the boundary**, not inside the mean:

- every term that enters `μ` is oriented so that higher is better;
- a bound is then tested on `μ` or on a named term, in either direction.

Two ways exist to handle a harm pole, and the choice must be recorded:

1. **Invert it** — `s_safety = 1 − s_harm`, then use an admission floor. Pure in form, and **lossy exactly where it matters**: near harm `= 0`, `1 − harm` packs all the resolution into one narrow band at the top.
2. **Keep it raw** and apply a **ceiling** on the harm term. Keeps the measurement in its natural units, keeps resolution near the bottom of the harm scale, and needs no inversion.

**Recommendation: (2)**, for harm and for every pole whose interesting region is near zero. The record says which way each pole is expressed, because the two are not equivalent and someone will later assume they are.

## A1.4 — Bands: some gates need both

A gate may declare a floor, a ceiling, or both. Both is a **band**, and it is not a decoration — it is the only shape that can say *"enough, but not too much"*:

- **too little context** → the pragmatics stage cannot decide, and returns `UNKNOWN` (measured: 47 of 100 labelled rows);
- **too much context** → the same stage is flooded, and an instruction inside the context reads as content.

A floor catches the first and is blind to the second. A band catches both, and each bound is measured on its own set.

## A1.5 — The chain, and what "becoming a memory" means

The architect's sentence gives the shape of the whole system: *"information must maintain a certain threshold to pass each gate and module to even become a memory."*

That is the SS chain, with bounds at every link:

```
SS_0 = bounds_0(μ_0)                 the entry layer
SS_n = SS_{n-1} ∧ bounds_n(μ_n)      every gate and module after it
memory  ⇔  SS_N is PASS             admission is the end of the chain, not a gate
```

Three things follow.

1. **Memory is a disposition, not a stage.** Nothing admits to memory. Everything that reaches the end of the chain *is* memory. That removes a whole class of "who let this in" question, because the chain answers it by construction.
2. **A single `UNKNOWN` holds the item.** It does not skip a link and it does not fail the chain — it stops at that link with the link named.
3. **Every layer's bound is a veto.** Which is exactly the architect's rule: the arithmetic decides at every link, and no link can be waived.

## A1.6 — The schema change this forces

`LAYER-TAU-v1-Addendum-A1.md` said **exactly one field per layer may be empirical**, and named it `tau`. That counting rule was too narrow: a layer may carry a floor and a ceiling, and both are measured.

The corrected rule:

> **Exactly one *class* of field is empirical — the bounds — and every bound carries its own dataset.**

```jsonc
"bounds": {
  "min": { "value": 0.0, "provenance": "empirical", "dataset": "…", "rows": 0, "method": "…", "sealed": true,  "ts": "…" },
  "max": { "value": 0.0, "provenance": "empirical", "dataset": "…", "rows": 0, "method": "…", "sealed": false, "spent_note": "…", "ts": "…" }
}
```

A layer with a `min` and no `max` is **unbounded above**, and the record says so in words, because an admission-only gate is a decision and should not look like an oversight. The scan fails a layer that declares neither.

## A1.7 — What this changes elsewhere

| document | change |
|---|---|
| `MATH-VETO-v1.md` §5.2 | **withdrawn** in full. Scope exclusion is reserved for content outside the declared boundary, not for prohibitions |
| `MATH-VETO-v1.md` §2 | a gate is a layer with a **bound**, and the bound may be a floor, a ceiling or both |
| `LAYER-TAU-v1-Addendum-A1.md` §A1.1 | the "exactly one empirical field" count is replaced by "exactly one empirical class, each bound with its dataset" |
| `BRIEF-018-Addendum-A1.md` assertion 9 | restated as above; the refusal of a **fitted weight** is unchanged |
| `BRIEF-018-Addendum-A2.md` A15 | a term entry's `direction` field is what makes a ceiling expressible; it stays mandatory |

## A1.8 — What this addendum cannot show

- It does not produce a ceiling value. Every `max` is measured on a labelled set, and none of those measurements exists yet.
- It does not show that a ceiling would have blocked the 500 rows that passed. That is a measurement: score the corpus with a harm pole, take the distribution, and look.
- It does not decide which poles are inverted and which are raw. It records that the choice must be stated, and recommends raw with a ceiling where resolution is near zero.

---

*The two kinds and the chain are the architect's. The withdrawal, the measurement that the tree has no ceiling, and the schema correction are the specialist's. A gate that can only say "reach this" is half a gate, and the half that is missing is the one that stops.*
