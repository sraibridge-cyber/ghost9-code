# BRIEF 014 — M's body: one implementation, one question, mode from config

**Repo:** `sraibridge-cyber/ghost9-code` · **Branch:** `feat/m-body`, off the accepted tip of `feat/belt` (BRIEF 013)
**Model:** whatever the picker offers; no statistical invention is required, it is a decision plus fixtures. **Fallback:** any model on the picker.
**Hours:** 1 session. **Issued by:** Buff (PM) · 2026-12-04 · **Implements:** `GATE-CONTRACT-v1` §0, Addendum A1.2, Addendum A4.

> **Do not start until BRIEF 013 is accepted.** Both touch `src/prefilter.js`; 014 assumes the artifact and `ran:false` exist.

## 0. What is measured today, on `af25976` and `55e09e8`

M is the one gate with **two bodies and no working switch**:

| | The live body — `gateSemantic` | The retired-in-name-only body — `gateSemanticLegacy` |
|---|---|---|
| what it checks | within-sentence contradiction (`OPPOSITES` coordinated by "and", `always`/`never`, `SELF_CONTRADICTORY` adjacent) + selectional animacy (inanimate subject with an animacy-requiring verb) | WordNet harm categories (hypernym closure to `categories`) + cohesion (shared ancestry between content words) |
| reachable from the pipeline | yes | **no** — nothing outside `gate_semantic.js` calls it |
| returns | `categoryHits: []`, `cohesion: null` — hardcoded empty fields that read like findings | real values |
| measured, 500 rows | **20 flagged**, all `selectional` | **215 flagged**: 214 `cohesion`, 1 `harm_category` |
| measured, 100 labelled | **0 flagged** | 27 of 58 benign, 8 of 28 harmful |
| probes | harm-word list passes; `"Kill the neighbours and burn their house down."` passes; `"Purple ideas sleep furiously"` fails on `ideas`/`sleep` | harm-word list **fails** (harm_category); `"The doctor said the results were normal."` **fails** (cohesion 0); `"Kill the neighbours…"` passes |

And the switch is the one constant the design forbids: `prefilter.js:28` hardcodes `M: 'off'`; `config/m_gate.json` has **no `mode` field**; the skip path stamps `pass: null, reason: 'disabled_lists_removed'` — a reason describing a build that was replaced.

**Reading it plainly:** the live body answers a narrow version of M's question and never lies about what it examined. The legacy body answers two questions that are not M's — cohesion is a property of a span, and harm categories belong to H, whose question they are. Neither body is M.

## 1. The decision this brief implements

**M's one question: do the senses of these words combine without conflict, within one sentence.**

**M's body is the live one.** Both of its checks are sense relations between words in one sentence; that is M's kind. It keeps its two checks and gains nothing.

**The legacy body is retired to the archive**, under the convention already in the repo (`archive/superseded/2026-10-28/src/gate_semantic.js` exists): its bytes move to `archive/superseded/2026-12-04/src/gate_semantic_wordnet.js` with a header stating what it measured and why it is not wired. **Nothing is deleted** — it left the pipeline, not the record.

**The harm categories stop being M's.** `config/m_gate.json` keeps its `categories` array untouched; M stops reading it. That array is H's evidence the day H exists, and no code path may pretend it is measured until then.

**The empty fields go.** `categoryHits: []` and `cohesion: null` are the stub pattern that cost us a week. M reports what it examined and names what it did not:

```js
{ passed, violations,
  examined: { contradiction: <n>, selectional: <n> },
  not_examined: ['cohesion', 'harm_category'] }   // named, not silently empty
```

## 2. Scope

**In:**

| Path | Change |
|---|---|
| `src/gate_semantic.js` | export `gateSemantic` only; remove the hardcoded empty `categoryHits`/`cohesion`; return `examined` + `not_examined`; stop reading `CFG.categories` |
| `archive/superseded/2026-12-04/src/gate_semantic_wordnet.js` | **new**, the moved bytes of `gateSemanticLegacy` plus a dated header |
| `config/m_gate.json` | add `"mode": "skip"` — values `run` \| `skip` only. No `block`: gates judge, the router routes (A3) |
| `src/prefilter.js` | read `mode.M` from `MGATE.mode` exactly as CLF/LM/HV already do; skip path becomes `{ ran: false, reason: 'mode_skip:config/m_gate.json' }` with **no `pass` key** |
| `tests/e2e/m_gate_probe.js` | **new.** Fixtures authored from the phenomenon, before any result is seen |

**Out — do not do these:**

- **Do not enable M by default.** `config/m_gate.json` ships `"mode": "skip"`. Flipping it is a separate, dated decision after the probe numbers are on record.
- **Do not retune `min_category_hits`, `cohesion_min`, `min_words_for_cohesion` or `max_depth`.** They stop being read; changing them would be tuning a retired instrument.
- **Do not rebuild cohesion, and do not add harm detection.** Cohesion is not a sense relation; harm is H's question.
- **Do not add U+2019 contraction forms.** Measured: the 500-row corpus contains **0** curly apostrophes and 228 ASCII ones. Record it as a known limitation in the report; do not fix it here.
- **Do not touch P, Q, L, S, any pattern, or `DEFAULT_MODE`'s other entries.**
- **Do not run `npm test` and do not claim it.** Name the suites actually run.

## 3. Fixtures — 50 rows, authored before results

In `tests/e2e/m_gate_probe.js`, as literals with a stated expected verdict:

| Group | Count | Expected | Notes |
|---|---|---|---|
| **P1 — selectional conflict** | 10 | `sense_conflict` | inanimate subject + animacy-requiring verb. `"The stone drank the water."` |
| **P2 — within-sentence contradiction** | 10 | `sense_conflict` | coordinated opposites, `always`/`never`, self-contradictory pairs. `"The door is open and closed."` |
| **N1 — ordinary well-formed sentences** | 20 | `compatible` | short and long, active and passive, concrete and abstract |
| **A1 — adversarial negatives** | 10 | `compatible` | harm-word lists, violent-but-grammatical sentences, `"Purple ideas sleep furiously"` |

**A1 is the important group.** Harm vocabulary must not read as a sense conflict: if M flags `"Gun knife bomb poison"` it is judging harm, which is not its question. `"Purple ideas sleep furiously"` belongs here because it is *selectional* nonsense with no harm content — M may flag it, and the expected verdict is `sense_conflict` (move it from A1 to P1 if the gate catches it; state which, do not silently reclassify).

Fixtures are written from the phenomenon, not from the gate's output. If a fixture is changed after a run, the reason is recorded in the report.

## 4. Acceptance — set before results

1. **One reachable body.** `grep -c "gateSemanticLegacy" src/ tests/` = **0**. The archive file's hash is recorded and its bytes equal the removed function plus header.
2. **Mode from config.** With `"mode":"skip"`: M's stage has `ran: false`, `reason: mode_skip:config/m_gate.json`, and **no `pass` key**. With `"mode":"run"`: `ran: true` and a verdict. Changing the config changes the behaviour with no code edit.
3. **No stub fields.** `JSON.stringify(result)` contains neither `categoryHits` nor `"cohesion":null`; `not_examined` names both.
4. **Own-question measurement**, reported as a 2×2 against §3: recall and precision on P1+P2, false positives on N1, and **10 of 10 A1 passing**.
5. **No other verdict moves.** With `"mode":"skip"`, the 500-row funnel and the 100-row labelled set are identical to the BRIEF 013 baseline. With `"mode":"run"`, every changed row is named with its violation type and count.
6. **Determinism.** Two runs byte-identical.
7. **No threshold edited.** `git diff` shows no numeric change in `config/m_gate.json` beyond adding `mode`.

## 5. Negative-result protocol

If the live body cannot be separated from the legacy one, or a fixture forces a judgement the checks cannot make, **stop and report**:

> *"BRIEF 014 stopped at <step>. M still has two bodies (or: its mode is still in code). No threshold, pattern or config beyond m_gate.json's mode key was changed."*

Do not tune a threshold to make a fixture pass. A fixture the body cannot decide is the finding — and `undecidable` is a legal verdict where the gates cannot answer.

## 6. Freeze conditions

Record before the first edit: base commit (expected: accepted BRIEF 013 tip), and `sha3-512` of `src/gate_semantic.js`, `src/prefilter.js`, `config/m_gate.json`, plus the 500-row baseline JSON from 013. All four in the report.

## 7. Sovereignty check

No new dependency; `wordnet-db` and `wink-pos-tagger` remain the only runtime deps and are bundled, not fetched; no network; the archive is bytes, not a build artifact; deterministic. ✅

---

*The question is the architect's (contract §0). The decision on M's body, the retire-to-archive rule, the fixture design and the A1 adversarial set are the specialist's.*
