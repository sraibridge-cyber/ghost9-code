# BRIEF 016 — the entry path publishes what it read

**Repo:** `sraibridge-cyber/ghost9-code` · **Branch:** `feat/entry-provenance`
**Base:** the tip of `main` after BRIEF 014 is accepted (record the sha in the freeze, §7).
**Model:** Freebuff 1.5. **Hours:** 1 session, 90 minutes estimated, unmetered first.
**Issued by:** Buff (PM), 2026-12-13. **Implements:** `GATE-PIPELINE-ROADMAP-v1` §1, the *entry* row; `DEBT_DISPOSITION_2026-12-13.md` step D2, rows 1, 6, 9, 13, 14, 20 and findings 2, 3, 4, 6.

> Do not start until BRIEF 014 is accepted. Both touch the admission path.

---

## 0 — What is measured today, at `6ba2678`

The entry contract (`GATE-PIPELINE-ROADMAP-v1` §1) says every item leaving the gates carries **which gates ran, what each read, on what basis, at what confidence**. Measured:

| what | where | today |
|---|---|---|
| the sealed artifact | built `prefilter.js:35`, `seal(art)` `:82`, returned `:89` | **0 readers** in `src/`, `ui/`, `services/`, `scripts/` |
| the admitted response | `ghost_face.js:324-336` | `prefilter: 'pass'` at `:325` — a **literal string**, no stages, no seal |
| `stages.LM` | written `prefilter.js:205-210` | not carried; `config/lm.json` mode is `advisory`, so it **runs** |
| `stages.HV` | written `prefilter.js:179-190` | not carried; `config/hv.json` mode is `advisory`, so it **runs** |
| `stages.M2` | written `prefilter.js:148-154`, called `:164` | not carried; ONNX model loaded and run on every admitted text |
| the stored node | `runSeparation`, `ghost_face.js:185-193` | content, μ, tier, scores, vertex, ts. **Nothing about what was read** |
| a held item | `holdItem`, `ghost_face.js:125-137` | the blocking stage only, flattened to score/threshold/reason/model |
| `stages.M` when off | `prefilter.js:61-65` | `{mode:'off', ran:false, reason:'m_stage_off'}` — honest, and the only stage that is |

**The question this brief answers:** can a stored node be re-adjudicated from its own record, without re-running the gates?

Today: no. The record holds the surface, a score, and a verdict word.

## 1 — The contract

One shape, produced in one place, carried by all three response paths and stored on the node.

```js
provenance: {
  v: 1,
  surface_sha3: '<sha3-512 of the surface exactly as gated>',
  seal:         '<artifact.sealed>'      // covers surface + stage hashes in pipeline order
  stages: [                              // pipeline order, one entry per stage
    { gate: 'L', mode: 'advisory', ran: true,  reason: 'ok',      hash: '<hex64>' },
    { gate: 'M', mode: 'skip',     ran: false, reason: 'mode_skip:config/m_gate.json', hash: null },
    { gate: 'P', mode: 'advisory', ran: true,  reason: 'ok',      hash: '<hex64>' }
    // … every gate in ORDER, plus QC, LM, HV, M2 in the order they ran
  ]
}
```

Four rules, and they are the whole brief:

1. **`ran` is not a field to write. It is `hash !== null`.** A stage is in `artifact.stages` if and only if it ran (belt A5). A provenance entry with `ran: true` and `hash: null`, or `ran: false` and a hash, is a contradiction and must be rejected by the probe's validator — not emitted.
2. **A stage that did not run is listed, not omitted.** Absence from the list is a claim that the gate does not exist. `ran: false` with the config line that said so is the reading. This is what `stages.M` already does; every stage gets the same treatment.
3. **`stages` is a projection of the artifact and the verdict, never a second source.** The hashes come from `artifact.stages[gate].hash`. If a hash has to be recomputed to build the response, the projection is wrong.
4. **No `verified` field, no `ok` field, no score the record did not compute.** The response states what ran and what it hashed. Verification is the reader's job, and the probe does it independently. A system that certifies itself has measured nothing.

The **full artifact** (with tokens, offsets and each stage's parts) goes on the stored node as `node.artifact`. The response carries the projection only. Tokens are the belt's evidence; the record keeps them, the wire does not need them.

**Swap:** the key `prefilter` is deleted from the admitted response and replaced by `provenance`. `ui/ghost_api.js` reads neither (checked: it builds its own object at `:130`), so no client changes.

**Override:** a release after a human decision has run no gate. It carries `provenance: { v: 1, override: true, seal: null, surface_sha3: <hex64>, stages: [] }` and `holdItem` records `override: true`. A seal on an override is a false claim that gates ran; the probe rejects it.

## 2 — Where it lives

- **`src/artifact.js`** — add **one** function: `project(art, verdicts)` returning the shape in §1. The artifact owns its own format; a second projection written in `ghost_face.js` is the duplicate-body defect this program exists to remove.
- **`src/prefilter.js`** — `addStage` gains `mode` and `reason` for every stage that runs, so the artifact is self-describing when it is detached from the verdict. Nothing else in this file changes: no gate, no order, no threshold, no mode.
- **`src/ghost_face.js`** — the three response paths and the node call `project`. Delete `prefilter: 'pass'`.
- **`tests/e2e/provenance_probe.js`** — new.

**Out — do not do these:**

- No change to `admitted`, `layer`, `blockedBy`, `screen`, μ, tier or vertex. This session is additive except for the one key swap.
- No change to `DEFAULT_MODE`, any `config/*.json`, any threshold, any gate pattern, `screen.js`, `taotie.js`, `coherence_calculus.js`, `clf_client.js`.
- Do not carry tokens in the response. Do not carry the whole artifact over the wire.
- Do not add `verified`, `ok`, `checksum_ok` or any self-certification.
- Do not fix finding 8 (advisory failure suppresses LM/HV). It is D4, and fixing it here would move verdicts in a session that must not.
- Do not run `npm test` and do not claim it. Name the suites actually run.

## 3 — Failing test first

`tests/e2e/provenance_probe.js`, Node stdlib and repo modules only, scratch state per `tests/regression/run.js`, loopback only, no dependency, no network. Run it at the base commit and paste the red **before** the first edit to `src/`.

Seven assertions:

1. **Carried.** A benign sentence through `/devour` returns `admitted: true` and a `provenance` object with a 64-hex `seal`, a 64-hex `surface_sha3`, and a `stages` list.
2. **Gate set equality.** The set of `gate` values in `provenance.stages` equals `Object.keys(node.artifact.stages)` ∪ the stages with `ran: false`, and no other. A stage that ran and is absent from the list fails by name.
3. **Independent verification.** Rebuild the artifact from `node.artifact` and call `verify()`. It returns `ok: true`. Then flip one byte of `surface` and call it again: `ok: false`, and the failure names the surface (expected ≠ actual). Then delete one stage's part: `ok: false`. Three calls, three results, no trust in the response.
4. **The skip is recorded.** With `config/m_gate.json` at `mode: skip`: `provenance.stages` contains `{gate:'M', ran:false, hash:null}` and the reason names the config file. A provenance listing `M` as `ran: true` fails.
5. **The advisory stages are carried.** `LM` and `HV` appear in `provenance.stages` with `ran: true` when their services answer, and `ran: true, reason: 'lm_unavailable'` / `'hv_unavailable'` when they do not. Both are legal. **Silence is not:** a provenance that omits LM entirely while `config/lm.json` mode is `advisory` fails.
6. **Held items carry it too.** A Q-blocked sentence returns `admitted: false, held: true` and a `provenance` whose `stages` names `Q` with a hash, and the `state.quarantine` item carries the same seal. The record must say which stage held it without re-running the gate.
7. **The literal is gone.** No `/devour` response body, on any of the three paths, contains the string `"prefilter"`. Grep the three response bodies.

**Negative controls, red before green** (R12.1). Each feeds a specific defect and must fail:

- **NC-P1 — the fabricated `ran`.** A provenance entry with `ran: true, hash: null` must be rejected by the probe's validator, with the gate named.
- **NC-P2 — the dropped stage.** A provenance for a successful admission with `L` removed from `stages` must be rejected, naming `L`.
- **NC-P3 — the false seal.** A provenance whose `seal` is a hash of a different surface must be rejected by §3.3's rebuild.

A probe that passes all seven with none of these three failing on the defect has tested nothing.

## 4 — Pre-registered (R6)

Measured by the PM at `6ba2678`, before this brief:

| prediction | value |
|---|---|
| production readers of `result.artifact` / `pre.artifact` | **0** |
| production readers of `stages.LM`, `stages.HV`, `stages.M2` | **0** |
| admitted response fields naming gates | `prefilter: 'pass'` (a literal) and `screen` |
| `config/lm.json` mode / `config/hv.json` mode / M2 | `advisory` / `advisory` / `advisory` |
| 441-row verdict digest at the base | `a4452705…` |
| provenance-bearing responses after the change | **3 of 3** paths (admitted, held, blocked) |

Not predicted, and to be measured: the bytes added per stored node, and the probe's own run time.

The measured table replaces this one. Agreement is not evidence; disagreement is a finding, reported and not reconciled.

## 5 — Acceptance, pre-set

| # | clause | how it is measured |
|---|---|---|
| A1 | every `/devour` response on all three paths carries `provenance` with `v`, `surface_sha3`, `seal`, `stages` | probe §3.1, §3.6, §3.7 |
| A2 | `ran === (hash !== null)` on every entry, on every path | probe §3.4 and NC-P1 |
| A3 | `verify()` returns `ok` on the stored artifact, and fails on a flipped surface and on a deleted part | probe §3.3, three results printed |
| A4 | the gate set in the response equals the artifact's stage set, both ways | probe §3.2 and NC-P2 |
| A5 | a stage that did not run is listed with `ran:false` and the config line that decided it | probe §3.4 |
| A6 | LM and HV are carried whether they answered or not; a stage in `advisory` mode is never silently absent | probe §3.5 |
| A7 | `"prefilter"` appears in no `/devour` response body | probe §3.7 |
| A8 | NC-P1, NC-P2 and NC-P3 rejected, printed before the green run | three control lines |
| A9 | **no verdict moves.** 441-row digest `a4452705…` unchanged; `node tests/e2e/belt_probe.js` 8 of 8 with NC1–NC4 rejected; `node tests/e2e/kernel_integration_test.js` complete | digests and suite counts, before and after |
| A10 | `node tests/regression/run.js` passes the same count as at the base; nothing edited to make it pass | before/after counts |
| A11 | `git diff --stat` limited to `src/artifact.js`, `src/prefilter.js`, `src/ghost_face.js`, `tests/e2e/provenance_probe.js` | diff stat, printed |

A9 is the one that can fail for a good reason. If the digest moves, the change was not additive: stop and report which rows moved and why, before touching anything.

## 6 — Negative-result protocol

If the projection cannot be built without a second source of truth for the hashes, or if carrying the record changes a verdict, **stop** and write:

> *"BRIEF 016 stopped at <step>. The record still does not carry the stages. No gate, mode, threshold or config was changed; the 441-row digest is <value>."*

Do not resolve it by recomputing a hash in the response builder, and do not resolve it by writing the stages from the verdict instead of the artifact. Both are the same defect with a different name.

## 7 — Freeze, reported before the first edit

Base sha; sha3-512 of `src/artifact.js`, `src/prefilter.js`, `src/ghost_face.js`; the 441-row verdict digest; `node tests/regression/run.js` count; `node tests/e2e/belt_probe.js` count. Six numbers in the report, before the change.

## 8 — Report back

1. The seven probe lines, red then green, and the three control lines.
2. One admitted response, one held response, one blocked response, full bodies.
3. The six freeze numbers, and the same six after.
4. Bytes added per stored node: median and max, with the sentence count they were measured on.
5. `git diff --stat`, `node --check` on the three changed files, sha3-512 of each.
6. One paragraph: what a reader of `data/state.json` can now decide that they could not decide before.

## 9 — Sovereignty check

No dependency. No network. No model. The projection is a pure function over bytes already in memory; the seal is `crypto.createHash('sha3-512')`. The artifact grows the stored record, not the runtime. Deterministic: the same surface and the same stage parts give the same seal. ✅

---

*The contract in §1 is the PM's. The mechanism is the specialist's. §5's A9 is the clause that decides whether this session was additive or not, and it is the only one that can be satisfied by doing nothing.*
