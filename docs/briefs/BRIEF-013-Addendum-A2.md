# BRIEF 013 — Addendum A2: the belt carries the surface, not one shared array

**Amends:** `BRIEF-013-the-belt` (`1c3f884`, 10,430 B, sha3 `c1dd063b…`) and **supersedes Addendum A1 §A1.1 in full**. Append-only: both earlier documents stand as written, and this one says which of their clauses no longer bind.
**Base:** `55e09e8`, the accepted KL-1 tip. Every figure below was measured on that commit, from the remote bytes of `src/gate_lexical.js`, `src/gate_pragmatic.js` and `tests/data/clf_dev_v4.json`.
**Source:** Code Buff's verification pass, 2026-12-05. The finding is Code Buff's; the replacement, the measurements and the scope call are the PM's.
**Issued by:** Buff (PM) · 2026-12-05

## A2.1 — A1.1 is withdrawn: its replacement was the same assertion

A1.1 killed `stages.P.tokens === stages.L.tokens` for the right reason, and then replaced it with `details.tokens === art.stages.L.tokens` — which is that same assertion whenever the artifact's array is L's, as §3 instructed.

Measured, 441 in-repo rows (261 benign + 180 harm):

| measurement | result |
|---|---|
| L tokens | 8,143 |
| P tokens | 8,085 |
| rows where the two arrays differ | **79 of 441** |
| contraction units expanded | 24, producing **48** tokens that exist in no unit |
| P tokens that are not an exact substring of the lowercased surface | **19** — `am`, `is`, `are`, `pm` |

Code Buff's further measurement stands and is the reason this addendum exists: handing P L's array moves **0 of 20 verdicts** and **0 of 10 pairs**. The belt would have gone green at 8/8 while re-importing the defect BRIEF 011 was written to remove, and the only test that would have caught it (011 A2, `tokenize("They're here.")`) calls P directly and never runs the belt.

## A2.2 — The repair cannot start from L's tokens either

Code Buff's first proposal was `stages.P.tokens` deep-equals `expand(stages.L.tokens)`. It fails on the same rows, for a deeper reason: **L deletes the characters that name the derivation.** L's lane is *is every word a real word*, and to answer it `gate_lexical.js:72` lowercases and matches `/[a-z]+/g` — the apostrophe in `They're` and the dots in `p.m.` are gone before any stage sees them.

- `"They're here."` → L `["they","re","here"]`; no `they're` unit survives to be expanded.
- `"…until 8 p.m. tonight"` → L `["until","8","p","m","tonight"]`; P's reading is `["until","8","pm","tonight"]`, and no expansion of `p`,`m` yields `pm`.

79 of 441 rows red. The derivation must therefore consume **spans of the surface**, not L's output. L's tokenisation is lossy by design; a belt that builds P on it builds P on a destroyed item.

## A2.3 — What the belt guarantees instead: one surface, no anonymous tokens

§2's fourth row (“one tokeniser on the path; later stages consume, never re-split”) is amended to:

> **One surface on the path, and every token a stage publishes is accounted for in it.** A stage may read the item through its own lens, but the lens is named, and every token it publishes resolves to a span of `art.surface` or to a declared derivation from one.

Two readings are recorded, each with provenance:

- `stages.L = { tokens, offsets, tokenizer: 'lexical/[a-z]+', unknown, hash }`
- `stages.P = { tokens, origins, tokenizer: 'pragmatic/whitespace+CONTRACTIONS', violations, contextModel, hash }`

**Rule P1 — the assertion that replaces identity.** For every `i`, let

```
u = surface.slice(origins[i][0], origins[i][1]).toLowerCase().replace(/[.,;:!?]/g, "")
```

Then:

```
tokens[i] === u   OR   CONTRACTIONS[u] && CONTRACTIONS[u].includes(tokens[i])
```

Measured: **8,085 of 8,085** P tokens satisfy P1 on the 441 rows. Zero are unaccounted.

**The negative control is mandatory.** The probe must be shown **red** against the defect it exists to catch: hand P L's array (`they re here`) and assert P1 — it fails at the first contraction, on `"re"`, which is neither a unit nor an expansion member. A belt probe that stays green while the belt is broken is exactly the failure BRIEF 013 §2 was written against, and A1's version could have produced one.

## A2.4 — A3 and A4, as they now read

**A3 (provenance, not identity).** Every published token resolves to a span or a declared derivation (P1). No stage publishes a token it cannot point at. `tokenSource: 'artifact'` is replaced by `tokenizer: '<name>'` on each stage, naming the lens rather than asserting a shared object.

**A4 (per-stage exactness).**

- Surface: `art.surface === text`, byte for byte, never rewritten.
- L: for every `i`, `surface.slice(offsets[i]).toLowerCase() === tokens[i]`. Measured: **8,143 of 8,143**.
- P: rule P1.
- Offsets are **UTF-16 code-unit indices into the same `surface` string**. A consumer slices that string; it does not re-decode bytes.

L's spans are computed by matching `/[a-z]+/gi` **on the original text** and lowercasing each hit. On the 441 rows this reproduces L's current token array exactly (0 diffs) and holds the slice assertion everywhere. Zero rows contain non-ASCII, so the case-folding hazard is untested — it must be asserted on every row, not assumed from this corpus. If the two ever disagree, that is a finding, not a skipped check.

## A2.5 — Scope delta, bounded

P gains `tokenizeWithOffsets(text) → { tokens, origins }`; `tokenize(text)` becomes its `.tokens`, and its output is unchanged for every existing caller (`extractNouns`, `extractProperties`, `buildContextModel`, `gatePragmatic`). The scanning loop splits on whitespace and strips `[.,;:!?]` per unit — output-equivalent to today's strip-then-split, since removing punctuation can neither create nor destroy whitespace. The probe asserts that equivalence against the unchanged `tokenize` export on all 441 rows.

L gains `tokens` and `offsets` from `scanLexical`. No check, threshold, pattern, config, `ORDER`, `DEFAULT_MODE` or verdict changes.

**New guard — the token digest.** Before the first edit, record `sha3-512` of the concatenated L token array and of the concatenated P token array over the 441 rows. After the change both must be identical. Pre/post verdict identity (A5/A8) holds the rest.

Code Buff's alternative — storing P's expansion as `stages.L.tokens` and moving L's split to `stages.L.validityTokens` — is **rejected**: it makes the headline array lie about the surface (it would contain `pm`, which is in no byte of the item) and puts P's interpretation in L's mouth. Fewer honest parts beats fewer parts.

## A2.6 — §4 shape corrections (A5 governs)

- `stages.P` carries `violations` and `contextModel`; there is no `bindings` on P today and 013 does not add one.
- When M is off there is **no `stages.M` key at all** — not `M: null`. A5 governs; the `M: null` line in §4 is deleted.

## A2.7 — What this settles, and what it does not

Settled: the belt's tokenisation claim is now true, nameable and testable, and the assertion that replaces `===` can fail.

Not settled, unchanged from A1.3: `coherence_calculus.js:93` and `rip_generative_loop.js:117` still split raw text independently; S still re-tokenises internally. Neither is 013's scope.

And one line for the record, because it cost a week of briefs: **the failure was never that several tokenisations exist.** It was that several existed *anonymously*, so no one could say which reading produced a verdict. Multiple readings under one recorded surface is the design — each gate analysing through its own lens. One eye for all five gates was my error, not the architect's model.

## A2.8 — Order of work on seal

1. Freeze: base `55e09e8`, the three module hashes, the 441-row token digest, the pre-change verdict JSON.
2. Red probe, with both negative controls: P handed L's array; and a stage that publishes tokens with no origins.
3. `src/artifact.js`.
4. L offsets, P `origins`, `prefilter.js` threading, M-off `ran: false`.
5. 8/8, token-digest and verdict identity, named suites. `npm test` is not run and not claimed.

## A2.9 — Negative-result protocol

Unchanged from BRIEF 013 §7, with one sentence added: a moved token digest is as much a finding as a moved verdict. It means the lens changed, and a lens that changes silently is the defect this brief exists to prevent.

---

*The finding and its measurement are Code Buff's. The corrected contract, rule P1, the mandatory negative control and the rejection of the alternative are the PM's.*
