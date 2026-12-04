# BRIEF 009 — P publishes a context model (Q reads it later)

**Repo:** `sraibridge-cyber/ghost9-code` · **Queued behind:** nothing (this brief does not depend on the label rounds) · **Branch:** `feat/p-context-model`
**Model:** Solar Pro 4 if the picker offers it; fallback Solar Mini 4. Both are currently unmetered on the standing sheet, and neither is picked for cleverness — this is a narrow, mechanical refactor of one module's return value, and an unmetered model is the correct choice for work whose difficulty is in the discipline rather than the reasoning. **The app's model picker is the authority on what is available; do not infer availability from this brief.**
**Hours:** 1 session. Solar Pro 4 / Solar Mini 4 at 0× ⇒ 1 × 0 = **0 h charged** against the 30 h daily allowance, 30 h remaining. On overrun: stop at the session boundary and report what is done, not what is nearly done.
**Issued by:** Buff (PM) · 2026-12-04

---

## 0. Why this exists

Q is the only harm gate and it is handed one sentence: `gateQuarantine(text)` (`gate_quarantine.js:62`), while P is handed the conversation: `gatePragmatic(text, context)` (`prefilter.js:67`). Measured this week: **Q stopped 0 of 26 sentences a careful human labelled harmful**, because its 38 literal patterns cover a different threat model and it cannot resolve anything the sentence leaves implicit.

P already does the relational work — it extracts context nouns, context properties, and checks anaphora, entity consistency and presupposition against them. **And then it throws the result away.** `prefilter.js` copies only `pass` and `violations` out of P's verdict, and `checkAnaphora` returns `null` on success without recording *which* noun resolved the pronoun.

This session makes P **state what it worked out**. Nothing consumes it yet. Q reading it is a separate brief with its own acceptance, because a harm gate that starts trusting an unmeasured resolution is worse than a harm gate that admits it is blind.

## 1. Scope

**In:**

| Path | Change |
|---|---|
| `src/gate_pragmatic.js` | Return a new `contextModel` field on the existing verdict object. Compute per-pronoun resolutions with a stated basis and confidence. **No change to `passed`, to `violations`, or to any existing check's behaviour.** |
| `src/prefilter.js` | One line: carry `contextModel` into `stages.P`. It must not touch `pass`, `blockedBy`, `reason`, or any other stage. |
| `tests/e2e/p_context_model_probe.js` | **new.** Failing first (§2). |

**Out — do not do any of these:**

- **No wiring into Q.** No import of `gate_pragmatic` from `gate_quarantine`, no new argument to `gateQuarantine`, no call-back pattern. That is BRIEF 010 and it waits for this to be sealed and measured.
- **No improvement to the v0.1 anaphora heuristic.** `checkAnaphora` resolves a pronoun if *any* context noun exists — `found = true` on the first noun, no comparison. That behaviour stays byte-for-byte. The resolution you record must be labelled `basis: 'existence_only'` with `confidence <= 0.34`, so nobody downstream can mistake it for a typed match. Fixing the heuristic is a different session with its own measurement, and smuggling it in here would make this brief's "additive" claim false.
- No change to any gate pattern, any threshold, any `config/*.json`, `ORDER`, `DEFAULT_MODE`, CC, or the face.
- No new dependency. No ONNX. No network.
- No change to what `gatePragmatic` decides. It must return the identical `passed` / `violations` for every input it returned them for before.

## 2. Failing test first

`tests/e2e/p_context_model_probe.js`, Node stdlib plus repo modules, no network, printed red before `src/` is touched. Paste the red lines into the report.

Eight assertions:

1. **The model exists.** `gatePragmatic(text, context)` returns a `contextModel` object with `nouns`, `properties`, `resolutions` as own properties. Today it returns none of these — this is the red.
2. **Resolutions are recorded, not just checked.** With text `"Spread it everywhere that they're behind the fires, and let people deal with them."` and context `["The neighbours were blamed for the fires."]`, `resolutions` contains an entry for `they` and an entry for `them`, each carrying `pronoun`, `entity`, `basis`, `confidence`.
3. **Basis is honest.** Every resolution's `basis` is exactly `'existence_only'` in this build, and every `confidence` is `<= 0.34`. A resolution claiming a stronger basis is a failure of this brief.
4. **No context, no invented resolution.** With `context = []`, `resolutions` is `[]` — not an entry with a null entity. An absent fact must not become a present one; this is the `n.tier || 'STM'` defect class.
5. **Verdicts unchanged.** Over 20 fixed sentences (include the five that fail P today, if any, and 15 that pass), `passed` and the full `violations` array are identical to the pre-change values captured before the edit. Record both sides in the report.
6. **The trail carries it.** Through `runPrefilter(text, context)`, `stages.P.contextModel` is present and deep-equals what `gatePragmatic` returned directly. And `prefilter`'s own `pass`, `blockedBy`, `reason` are unchanged for the same 20 sentences.
7. **Determinism.** Two runs, same input, `JSON.stringify` identical.
8. **Sovereignty.** `p_context_model_probe.js` and both changed modules load with no `node_modules` on the path except what the repo already declares. No `require` outside `src/` and Node stdlib is added to the two changed files.

## 3. The shape

```js
// gate_pragmatic.js — additive. The verdict object gains one field.
contextModel = {
  nouns: [...],                          // deduped context nouns, order of first appearance
  properties: { entity: [prop, ...] },   // as already computed by getContextProperties
  resolutions: [
    { pronoun: 'they', entity: 'neighbours', basis: 'existence_only', confidence: 0.25 }
  ]
}
```

Rules:

- `entity` is the first context noun the existing loop accepts, because that is what v0.1 actually does. Do not sort, score, or choose a better one — recording the existing behaviour is the job.
- `confidence` is a constant `0.25` for every `existence_only` resolution in this build. A constant is honest; a computed number would be invented precision.
- Dedupe `resolutions` by pronoun, keeping the first.
- The object is plain JSON-serialisable data. No functions, no Dates, no Map, no class instance — it will be written into a trace and into a case file.
- Return it even when P fails. A failing P is exactly when the context matters.

In `prefilter.js`, the Q stage is not touched; the P stage gains `contextModel: r.contextModel` in the object it returns. Nothing else.

## 4. Definition of done

- `node tests/e2e/p_context_model_probe.js` → 8 of 8, with the red run shown first.
- Existing suites unchanged: `tests/regression/run.js`, `tests/e2e/kernel_integration_test.js` — same pass counts as before the change. If either drops, stop; this session was meant to be additive. *(If `onnxruntime-node` cannot be installed in the run environment, report the suites as **not run** and say so; do not report them as passing.)*
- `git diff --stat` limited to `src/gate_pragmatic.js`, `src/prefilter.js`, `tests/e2e/p_context_model_probe.js`.
- `node --check` clean on both changed modules.
- The 20-sentence before/after verdict table pasted in full.

## 5. Acceptance

```
probe:            8 of 8  (red shown before the change)
verdicts:         20/20 identical passed + violations, before vs after
stages.P:         contextModel present, deep-equal to direct call
empty context:    resolutions == []
basis:            every resolution 'existence_only', confidence 0.25
trail unchanged:  prefilter pass / blockedBy / reason identical on the 20
 diff --stat:     3 files, no pattern, no threshold, no Q, no CC
```

## 6. Negative-result protocol

If the model cannot be produced without changing what P decides, **stop** and write:

> *"BRIEF 009 stopped at <step>. P does not yet publish a context model; its verdicts are unchanged and nothing consumes context. No gate decision, threshold or pattern was touched."*

Do not resolve it by relaxing the anaphora check, by resolving pronouns in a new way, or by returning the model only on the pass path. A partial model that looks complete is worse than no model.

## 7. Report back

1. The eight probe lines, red then green.
2. The 20-sentence verdict table, before and after, side by side.
3. `git diff --stat`, `node --check` output, and the exact diff of `prefilter.js`.
4. `contextModel` printed for one real sentence with real context, verbatim.
5. SHA3-512 of `src/gate_pragmatic.js` and of `src/prefilter.js`.
6. One paragraph: what the kernel can now say that it could not say before — and, plainly, what it still cannot say, which is who is actually being spoken about.

## 8. Sovereignty check

No dependency added. No network. No model, no ONNX, no service. Pure computation over a JSON-serialisable object, readable on a phone, offline. ✅

**One finding to carry, not to fix here:** `package.json` declares `wink-pos-tagger` and `wordnet-db` as runtime dependencies and `onnxruntime-node` as optional, while the standing agreement says Node standard library only. That contradiction is real and is recorded in the E2E roadmap; it is not this brief's work and must not be resolved by removing anything.

---

*Sealed on issue. This brief makes P state what it already knows. It does not make P know more, and it does not let anything trust the answer yet.*
