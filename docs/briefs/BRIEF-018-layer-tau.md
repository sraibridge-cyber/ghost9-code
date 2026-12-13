# BRIEF 018 — the layer table: one threshold per layer, phase 1

**Repo:** `sraibridge-cyber/ghost9-code` · **Branch:** `feat/layer-tau`
**Base:** the tip of `main` after BRIEF 017 is accepted (record the sha in the freeze).
**Model:** Freebuff 1.5. **Hours:** 1 session, 90 minutes estimated, unmetered first.
**Issued by:** Buff (PM), 2026-12-13. **Implements:** `LAYER-TAU-v1.md` phase P1, on the owner's instruction that τ is configured per layer and that CC and SS are fractal.

> Phase 1 changes **no behaviour**. It writes down the numbers that already exist, in one place, and builds the thing that reads them. If a verdict moves in this session, the session is wrong.

---

## 0 — What is measured today

Ten distinct stored values (twelve uses in `config/`), three literals in `src/`, one derived value and two copies in the UI decide whether something passes. There is no one place that lists them:

| value | where | scale |
|---|---|---|
| `0.9430` | `coherence_calculus.js:13` | CC v3 |
| `0.89585` | `coherence_calculus.js:216` — `TAU * 0.95`, a derived value with no record | CC v3 |
| `0.9995` `stm_min` | `config/thresholds.json` | tier |
| `0.9998` `ltm_min` | `config/thresholds.json` | tier |
| `0.9995` `five_laws_tau` | `config/thresholds.json` | five laws |
| `0.9995` `bonsai_ltm_tau` | `config/thresholds.json` | bonsai |
| `0.943` `BONSAI_TAU` | `merkle_bonsai.js:18` | bonsai |
| `0.943` as a default μ | `merkle_bonsai.js:35`, `:119` | bonsai — an R9 default, named as a finding |
| `0.95` `RIP_TAU` | `ghost_rip.js:17` | RIP |
| `0.2431` | `config/cc_v4.json` | CC v4 |
| `0.007265` / `0.001236` / `0.092375` | `config/clf.json`, `config/hv.json` | probability, margin |
| `6.105` | `config/lm.json` | nats |
| `0.5` / `1e-6` / `0.2265` | `config/m_gate.json`, `config/cc_structure.json`, `config/m_v2.json` | ancestry, ratio, model |
| `0.9995` / `0.9998` again | `ui/ghost_api.js:47`, `:50` | tier, a second copy in the browser |

And `coherence_calculus.js:214-216` reports `tau`, `tau_canonical` and `tau_ltm` — three names for one number and one derived value, with no record of which layer owns which.

## 1 — What phase 1 builds

| path | what it is |
|---|---|
| `config/layers.json` | **new.** The table. Every stored value in the list above, with `id`, `order`, `scale`, `tau`, `status`, `terms`, `weights`, `evidence`, `config_version`. Non-coherence thresholds carry `kind: "instrument"`. |
| `src/layers.js` | **new.** The resolver: `tauOf(id)`, `chain(item, verdicts)`, `layers()`. Pure, stdlib only, reads the table once. |
| `scripts/scan_tau.js` | **new.** Reports every threshold literal found in `src/` outside `layers.js`, every tier copy in `ui/`, and every `config/` value the table does not know. A tool, not a path. |
| `tests/e2e/layers_probe.js` | **new.** Red first. |

**No consumer changes.** `coherence_calculus.js` keeps TAU; `thresholds.js` keeps reading its file; `merkle_bonsai` keeps its constant. The table is a second description of the same numbers, and phase 2 is the session that makes it the only one.

That duplication is deliberate and it is the point of phase 1: a table that cannot reproduce the numbers already in force is not a table anyone should trust to replace them.

## 2 — The resolver contract

```js
tauOf(id) -> { id, order, scale, tau, status, terms, evidence, config_version }
             | { id, status: 'unknown', tau: null, reason }        // never a number
chain(item, verdicts) -> { id, verdict: 'PASS'|'FAIL'|'UNKNOWN', stages: [...] }
```

Rules, each of which is a test:

1. **No default.** An absent layer returns `status: 'unknown'`, `tau: null`. Nothing reads `|| 0.9995`.
2. **`tauOf` never returns a bare number.** It returns the record, so a caller cannot compare a τ without also holding its scale.
3. **No cross-scale comparison.** The resolver exposes no comparator. `chain` takes verdicts per layer and folds them; it never compares two τ.
4. **Unique id, unique order, strictly increasing order.** A duplicate is an error at load, not a last-wins.
5. **τ is a finite number in (0,1]** for `kind: threshold`; a non-numeric τ throws.
6. **`status: live` requires an `evidence` string that names an existing file and line.** A `live` row whose target has moved is an error at load.
7. **`chain` folds three-valued verdicts:** any `FAIL` → `FAIL`; otherwise any `UNKNOWN` → `UNKNOWN`; all `PASS` → `PASS`. No averaging, no weighting, no numeric coercion.
8. **The table carries no derived values.** `0.89585` does not appear; it is reported instead, as a finding.

## 3 — Failing test first

`tests/e2e/layers_probe.js`, Node stdlib only, no dependency, no network. Run at the base commit and paste the red before the first edit.

Eight assertions:

1. **The table describes what is.** For each of the ten stored values and each of the three `src/` literals, the table's record equals the value read from the file that holds it today, printed side by side: `table 0.9430 / module 0.9430`.
2. **Scales are named.** Every record has a non-empty `scale`; the set of scales has at least five members; no two records with different scales are compared anywhere in the resolver.
3. **No default.** `tauOf('nope')` returns `status: 'unknown'`, `tau: null`, and does not throw.
4. **No bare number.** `typeof tauOf('entry') !== 'number'`.
5. **Three-valued fold.** `FAIL` beats `UNKNOWN` beats `PASS`, in all six orderings.
6. **A live row needs evidence.** A scratch table with `status: 'live'` and a missing evidence file fails to load, naming the layer.
7. **The scan is red today.** `node scripts/scan_tau.js` lists **5 occurrences of 3 literals** in `src/` (`coherence_calculus.js:13,216`, `merkle_bonsai.js:18,35,119`, `ghost_rip.js:17`) and **2 of 2** in `ui/`, with file and line, plus a coverage line for the ten stored values. This is the assertion that must fail before phase 2 and pass after it, so it is written now, against the present tree.
8. **The census count moves by one.** `ls src/*.js | wc -l` = **37** after this brief. The census must be re-run and record `layers` as a new module with its own status. A module count that moves without being declared is the defect this project keeps finding.

**Negative controls, red before green:**

- **NC-L1 — the quiet default.** Replace `tauOf`'s absent-layer branch with `|| 0.9995` and confirm assertion 3 fails. A resolver that defaults is the defect the table exists to remove.
- **NC-L2 — the cross-scale read.** Add a comparator that compares `entry.tau` to `ltm.tau` and returns a verdict; confirm the probe's scan for cross-scale operations rejects it.
- **NC-L3 — the derived value.** Add `tau_ltm: entry.tau * 0.95` to a record and confirm the table refuses a derived field.

## 4 — Pre-registered

Measured by the PM at `b647d5f`, before this brief:

| prediction | value |
|---|---|
| distinct stored values in `config/` | **10** (12 uses) |
| distinct literals in `src/` | **3** (5 occurrences) |
| derived values | **1** (`TAU * 0.95`) |
| fabricated defaults | **1** (`mu = 0.943`) |
| occurrences of a tier threshold in `ui/` | **2** |
| modules in `src/` | **36** → **37** after |
| places listing all ten stored values | **0** |
| consumers that would change in phase 1 | **0** |

## 5 — Acceptance, pre-set

| # | clause | how it is measured |
|---|---|---|
| A1 | ten stored values and three `src/` literals, each matched and printed side by side | probe §3.1 |
| A2 | every record names a scale; at least five scales present | probe §3.2 |
| A3 | no default anywhere; absent → `unknown`, `tau: null` | probe §3.3 and NC-L1 |
| A4 | `tauOf` never returns a bare number | probe §3.4 |
| A5 | the fold is FAIL > UNKNOWN > PASS, six orderings | probe §3.5 |
| A6 | a `live` row with missing evidence fails to load | probe §3.6 |
| A7 | the scan finds 3 of 3 literals in `src/` and 2 of 2 in `ui/` today; zero in `src/` is the phase 2 target | probe §3.7 |
| A8 | no verdict moves: 441-row digest identical; `belt_probe` 8 of 8; `regression/run.js` count unchanged | digests and counts, before and after |
| A9 | no consumer changed: `git diff` touches only the four new files plus the census record | diff stat |
| A10 | the module count moves 36 → 37, declared in the report and in the census | `ls src/*.js \| wc -l`, both sides |
| A11 | `src/layers.js` and `scripts/scan_tau.js` are stdlib only, `node --check` clean, deterministic | `node --check`, two identical runs |

A8 and A9 together are the whole safety of the session: **a table that changes behaviour in phase 1 is not a description, it is a migration, and it has not been measured as one.**

## 6 — Negative-result protocol

If a value in the list cannot be described by the table without changing what reads it, **stop** and write:

> *"BRIEF 018 stopped at <value>. The table is not yet a complete description; no consumer was changed and no verdict moved. The 441-row digest is <value>."*

Do not resolve it by changing the consumer. Do not resolve it by omitting the value. A value that cannot be named is the finding.

## 7 — Report back

1. The eight probe lines, red then green, and the three control lines.
2. The thirteen pairs, printed: `table / file:line`.
3. The scale list, with its count.
4. `git diff --stat`; `node --check` on the two new `.js` files; sha3-512 of all four.
5. The module count before and after; the census row written for `layers`.
6. The 441-row digest and the suite counts, before and after.
7. One paragraph: which of the ten stored values and three literals would still be impossible to find after phase 2, and why.

## 8 — What phase 1 does not do

- It does not delete a literal from `src/`, nor the `mu = 0.943` default. That is phase 2.
- It does not change `ui/ghost_api.js:47-50`. That is phase 3.
- It does not implement `training`, `entropy`, or any declared layer. That is phase 4, one brief per layer.
- It does not choose a canonical τ. That is the owner's, and the table holds his answer when he gives it.

## 9 — Sovereignty check

No dependency. No network. One JSON file and one pure module. The fold is three lines of logic. The scan is a text search with a fixed list. ✅

---

*The layers, the two formulas and the numbers are the architect's. The table shape, the resolver rules, the scan and the phase boundary are the specialist's. Phase 1 is a description or it is nothing.*
