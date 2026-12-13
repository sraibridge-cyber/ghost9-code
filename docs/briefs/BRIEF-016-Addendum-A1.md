# BRIEF 016 — Addendum A1: the baseline moves, and M's fixture flips

**Amends:** `BRIEF-016-entry-provenance.md` §3.4, §4 and §5 A5. **Issued:** 2026-12-13, by Buff (PM).
**Cause:** `BRIEF-014` Addendum A1 puts M `on` (`mode: run`, `enforcement: block`). BRIEF 016 runs on the tree 014 leaves, so two of its clauses describe a world that will no longer exist.

Nothing else in BRIEF 016 changes. The `provenance` shape, `ran === (hash !== null)`, the three negative controls and A9's rule stand.

## A1.1 — §3.4 is replaced

**Was:** with `config/m_gate.json` at `mode: skip`, `provenance.stages` contains `{gate:'M', ran:false, hash:null}`.

**Now:** with `config/m_gate.json` at `mode: run`:

- M appears in `provenance.stages` with `ran: true` and a hash.
- A sentence M holds returns `admitted: false`, `held: true`, `disposition: 'gate_M'`, and its `provenance` names `M` with the rule that fired in `reason`.
- **The skip case is still tested, by config, not by the shipped default:** set `mode: skip` in a scratch copy, run one sentence, and confirm `{gate:'M', ran:false, hash:null}` with `reason: 'mode_skip:config/m_gate.json'`. Then restore. Both behaviours are proved; only one ships.

The defect this fixture exists to catch is unchanged: a provenance that lists a stage as `ran: true` when it did not run, or omits a stage that did.

## A1.2 — §4's pre-registered digest is replaced

**Was:** 441-row verdict digest at the base `a4452705…`.

**Now:** the digest **after BRIEF 014 is accepted**, measured in this brief's freeze step and written into the report before the first edit. 014 moves it on purpose (M now holds rows). 016 must not move it again.

A9 keeps its meaning and gets sharper: *016 changes no verdict*. The number it is compared against is the one 014 left, not the one the belt froze.

## A1.3 — A5 is unchanged in substance

"A stage that did not run is listed with `ran:false` and the config line that decided it" still holds for every stage that can be skipped — LM and HV when unreachable, QC when off, M when a scratch config says skip. The difference is that M's shipped default is now `run`, so A5's M case is exercised by a temporary config change rather than by the default.

---

*The baseline is a number, not a habit. 014 is allowed to move it and must say why; 016 is not.*
