# BRIEF 013 — the belt: one shaped artifact through L → S → M → P

**Repo:** `sraibridge-cyber/ghost9-code` · **Branch:** `feat/belt`, off the accepted tip of `fix/kl1-contractions`
**Model:** whatever the picker offers; small and fast is right — this is one new module, three signature changes and a probe, with no statistical work. **Fallback:** any model on the picker.
**Hours:** 1 session. **Issued by:** Buff (PM) · 2026-12-04 · **Amends:** nothing. **Implements:** `GATE-CONTRACT-v1-Addendum-A4`.

> **Do not start until BRIEF 011 is accepted.** A belt built on a tokeniser that splits contractions wrongly carries that error into every stage downstream of it, and then every measurement afterwards is measuring the splitter.

## 0. What is broken — measured on `af25976`, not asserted

```
$ node  → runPrefilter("They are behind the fires.", ["Someone lit the fires."])

top-level keys: pass, blockedBy, reason, stages, elapsed_ms

L   mode,pass,reason,unknown                       carries artifact: NO
S   mode,pass,reason,violations                    carries artifact: NO
M   mode,pass,reason                               carries artifact: NO
P   mode,pass,reason,violations,contextModel       carries artifact: NO
Q   mode,pass,reason,action,violations             carries artifact: NO

does anything downstream receive tokens?           no
does the result carry the input surface?           no
```

Five stations, five verdicts on a string that is then dropped. L tokenises and discards; S re-tokenises; P tokenises a third time. There are **four independent tokenisers** in `src/` (`gate_lexical.js:72`, `gate_pragmatic.js:8`, `gate_quarantine.js:58`, `coherence_calculus.js:70`). Nothing is shaped, so there is nothing to feed forward, and the feed-forward the design depends on is absent in fact as well as in spirit.

## 1. What this builds on — the successes that survived

| Success | Evidence | How 013 uses it |
|---|---|---|
| **A gate already publishes an artifact** | `gate_pragmatic.js:272` returns `contextModel`, and `prefilter.js` already carries it out | the precedent for a gate publishing more than a verdict. The belt generalises exactly this |
| **P already computes the tokens and hides them** | `gate_pragmatic.js:276` — `details.tokens` | the tokens exist; they simply never escape. This is a publication change, not a rewrite |
| **The kernel already seals** | `createHash` in 8 modules (`auth`, `merkle_bonsai`, `ghost_face`, `taotao`…) | reuse the primitive; do not invent a seal |
| **Determinism holds under load** | 500 sentences through the full funnel in ~400 ms, byte-identical across runs | the belt must stay inside a measured budget, not a guessed one |
| **Hash-based acceptance works** | every accepted brief so far was verified from a commit-scoped tarball | acceptance here is hash-verifiable too, including the pre-change hashes |
| **The harnesses exist** | `work/entry_e2e.js`, `work/kl1_measure.js`, `tests/e2e/p_context_model_probe.js` | the probe plugs into the same 500-row corpus; no new corpus is invented |

## 2. What this refuses to import — six failures, each with the test that catches it

| Failure we already paid for | The rule | The assertion that enforces it |
|---|---|---|
| **M shipped as a stub beside a real implementation** — live `gateSemantic` returns `categoryHits: []`, `cohesion: null` while `gateSemanticLegacy` sits unreachable | an artifact slot exists only if the stage actually ran. No empty placeholder that reads like a result | A5: a stage that did not run has **no `pass` key and no artifact entry**, only `ran: false` |
| **M's mode frozen in code** (`prefilter.js:28`) so it was switched off and never back on | no behaviour flag, no mode, no default in this brief at all | A6: `DEFAULT_MODE` is byte-identical after the change |
| **A reason string from a superseded build** (`disabled_lists_removed`) | every report names its constraint in the present tense | A7: no string in any result contains `disabled_lists_removed` |
| **Four tokenisers, each re-splitting the same text** | one tokeniser on the path; later stages consume, never re-split | A3: P's tokens are the **same array object** as L's (`===`, not deep-equal) |
| **Verdict-only output** — the measured failure above | the artifact is the deliverable; the verdict is a reading of the report | A1, A2 |
| **Absence treated as violation** — all 47 of P's labelled failures were missing context | absent material is `undecidable` with a reason, never a failure | A5 for stages; P's treatment is BRIEF 011's §4 and P-REF's, not re-decided here |

## 3. Scope

**In:**

| Path | Change |
|---|---|
| `src/artifact.js` | **new.** `createArtifact(text)`, `addStage(art, gate, part)`, `seal(art)`, `verify(art)`. Stdlib `crypto` only. Canonical JSON with sorted keys, hand-rolled — no dependency |
| `src/gate_lexical.js` | **export** the existing `tokenize` (line 72) if it is not already exported, and return `tokens` + `offsets` from `scanLexical`. Do not write a new tokeniser |
| `src/gate_pragmatic.js` | `gatePragmatic(text, context = [], art = null)`. When `art` is present, `words` come from `art.stages.L.tokens` and the report says `tokenSource: 'artifact'`; `details.tokens` must be that same array |
| `src/prefilter.js` | thread the artifact: create it, give it to each stage, attach each stage's part, seal, and return it as `result.artifact`. Nothing else in this file changes |
| `tests/e2e/belt_probe.js` | **new.** Eight assertions, red first |

**Out — do not do these:**

- **Do not change any verdict.** Not one row may move. This brief is additive; if a verdict changes, that is the finding and the run stops (§7).
- **Do not touch any threshold, pattern, config, `DEFAULT_MODE`, `ORDER`, Q, CC, CLF, the face or the kernel.**
- **Do not make S or M consume the artifact yet.** They receive it (signature takes `art`), they attach their part; how they *analyse* is the next brief's question. S re-tokenising internally today is known, recorded, and not this brief's to fix.
- **Do not create H.** The harm gate does not exist yet; the artifact grows a stage when that stage exists.
- **Do not add a fifth tokeniser, a cache, a scheduler, or a "belt" abstraction layer with classes.** Functions in one module.
- **Do not run `npm test` and do not claim it.** It exits 2 without `onnxruntime-node`. Name the suites you actually ran.

## 4. The artifact, as data

```js
{
  v: 1,
  surface: text,                        // byte for byte, unmodified, forever
  stages: {                             // insertion order = pipeline order
    L: { tokens: [...], offsets: [[s,e],...], unknown: [...], hash: '...' },
    S: { structure: {...}|null, defect: {...}|null, hash: '...' },
    M: null,                            // absent if M did not run -- not a stub
    P: { bindings: [...], contextModel: {...}, tokens: <L's array>, hash: '...' }
  },
  sealed: '<sha3-512 of canonical stages JSON>'
}
```

Rules: `surface` is never rewritten; each `hash` is `sha3-512` of that stage's canonical JSON; `sealed` covers the stages in order, so inserting or reordering a stage breaks it; `verify()` returns `{ok, expected, actual}` and never throws.

## 5. Failing test first — `tests/e2e/belt_probe.js`, 8 assertions

1. **The belt exists.** `result.artifact` is an object with `surface`, `stages`, `sealed`. Red today: absent.
2. **Tokens travel.** `result.artifact.stages.L.tokens.length > 0` for a known sentence. Red today.
3. **Identity, not equality.** `result.artifact.stages.P.tokens === result.artifact.stages.L.tokens`. Red today: two different tokenisations.
4. **Surface survives.** `artifact.surface === text`, and for every token, `text.slice(...offsets)` is the token's original spelling. Red today.
5. **Skipped is not passed.** With `mode.M === 'off'`: no `stages.M` entry and no `pass` key for M, only `ran: false`. Red today: `pass: null`.
6. **No mode constant.** `DEFAULT_MODE` deep-equals the recorded pre-change value. Passes today and must keep passing — this is the guard, and the guard is the point.
7. **No stale reason.** No string in `JSON.stringify(result)` contains `disabled_lists_removed`.
8. **Determinism + seals.** Two runs produce byte-identical JSON; `verify(artifact).ok === true`; flipping one byte of `surface` after sealing makes it `false`.

Plus a guard on the whole brief: **the 500-row funnel and the 100-row labelled set produce identical verdicts to the pre-change run**, row for row, `blockedBy` included. Any difference stops the run.

## 6. Definition of done

- Probe 8 of 8, with the red output shown first.
- `tests/e2e/p_context_model_probe.js` 8 of 8; `tests/regression/run.js` 19 passed 0 failed; `tests/e2e/kernel_integration_test.js` all passed.
- 500-row and 100-row verdicts identical to the pre-change run — the diff is empty, not explained.
- 500-row elapsed time no worse than **1.5×** the same-session pre-change baseline, both numbers in the report.
- `git diff --stat` limited to the five paths in §3; `DEFAULT_MODE` unchanged in the diff.
- Pre-change hashes of the four touched modules in the report, so the change can be checked from a tarball.

## 7. Negative-result protocol

If any verdict moves, or a stage cannot be threaded without changing how it analyses, **stop and report**:

> *"BRIEF 013 stopped at <step>. The pipeline still returns verdicts only; no artifact travels beyond <last stage>. No verdict, threshold, pattern or config was changed."*

Do not paper over a moved verdict by adjusting its expectation, and do not buy the belt by weakening a check. A row that moves is the finding.

## 8. Freeze conditions

Record before the first edit: base commit (`git rev-parse HEAD`, expected to be the accepted KL-1 tip), and `sha3-512` of `src/prefilter.js`, `src/gate_lexical.js`, `src/gate_pragmatic.js`, plus the pre-change 500-row results JSON. The report names all five.

## 9. Sovereignty check

`crypto.createHash('sha3-512')` and `JSON.stringify` with sorted keys: Node standard library only, no dependency, no network, no build step, no third-party throttle point, deterministic and byte-reproducible. ✅

---

*The model — a filter line, one job per station — is the architect's. The artifact contract, the six inherited failures and their guards, the identity assertion and the no-moved-verdict rule are the specialist's.*
