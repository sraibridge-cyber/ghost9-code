# BRIEF 018 — Addendum A1: three provenance classes, one fitted field

**Amends:** `BRIEF-018-layer-tau.md` §0, §1, §2, §3 and §5. **Issued:** 2026-12-13, by Buff (PM).
**Cause:** the owner's reminder that *"threshold is the only variable determined empirically, while all other variables of the formula are populated by the system or the lead"*, and `LAYER-TAU-v1.md` Addendum A1.

Nothing else in BRIEF 018 changes. Phase 1 still changes no behaviour. A8 and A9 still decide whether the session was a description or a migration.

## A1.1 — The record gains a class per field

Every field in `config/layers.json` becomes `{ value, provenance, source, config_version, ts }` with `provenance` in `{ empirical, system, lead }`:

| field | class | required alongside the value |
|---|---|---|
| `tau` | **empirical** | `dataset`, `rows`, `method`, `sealed` (true/false), `spent_note` when false |
| `target` | **lead** | `date`, `rationale` |
| `terms[]` | **system** | `producer` (`file:line`) and `population` (one line, how the value is computed) |
| `weights[]` | **lead** | `date`, `rationale`; **no dataset field permitted** |
| `floor` | **lead** | `date`, `rationale` |

**Exactly one field per layer record may be `empirical`.** The loader counts them and refuses a record with 0 or 2.

## A1.2 — Three new assertions

Add to §3's eight:

9. **One fitted field.** For every layer, the number of `empirical` fields is exactly 1, and it is `tau`. A record whose weight carries a dataset fails by name.
10. **A threshold without a dataset is refused.** A scratch record with `tau` and no `dataset` fails to load.
11. **A target is not a threshold.** `judge(layer, μ)` refuses a layer whose only value is a `target`, and `targetOf(id)` is a separate call that no judging path uses. `0.9995` is reachable as a target and not as a boundary.

## A1.3 — Three new negative controls

- **NC-P1 — the fitted weight.** Add `weights.D6.provenance = 'empirical'` with a dataset. The loader must refuse it, naming `D6`.
- **NC-P2 — the undocumented threshold.** Delete `tau.dataset` from a record. The loader must refuse it.
- **NC-P3 — the target as a boundary.** Point `judge()` at the `target` field and confirm assertion 11 fails.

## A1.4 — Two records that this addendum forces into the open

- The eight CC weights are `lead` class with `rationale: "unrecorded, 2026-12-13"`. Writing that is the point: an unrecorded choice is recorded as unrecorded, not fitted to fill the gap.
- `0.9995` enters the table as a **target**, not as `stm_min`. The tier thresholds `0.9995` / `0.9998` stay `tau` and keep their existing record; the canonical figure in WT-11 and K7.3 is a target and says so.

## A1.5 — Acceptance additions

| # | clause | how it is measured |
|---|---|---|
| A12 | every field carries one of the three classes, and exactly one is `empirical` per layer | probe §3.9 |
| A13 | a fitted weight, a dataset-less `tau` and a target used as a boundary are all refused | NC-P1, NC-P2, NC-P3 |
| A14 | the eight CC weights and the `0.9995` target appear with their class and their rationale-or-admission | the table, printed |
| A8, A9 | unchanged, and they still decide the session | digests, diff stat |

## A1.6 — The module count is unchanged

No new file in `src/` beyond `src/layers.js`. The count still moves 36 → 37, and the census still has to declare it.

---

*The reminder is the owner's. The schema, the refusal set and the two forced records are the specialist's. One fitted variable per layer, and it is the boundary.*
