# BRIEF 009 — Addendum A1 (P publishes a context model)

**Amends:** `BRIEF-009-P-context-model.md` · **Append-only.** The sealed brief's bytes are unchanged — 9,561 B, SHA3-512 `0ea17e7c5b2afa35a737ec79ed800fd5df3d44d17c371cade17e3c9d9da960f900a94b94f50f008a8cc42bed25244bece3137fc27315cedc186721159b58a079`. This addendum supersedes two clauses **by naming them**, not by editing them.

**Issued by:** Buff (PM) · 2026-12-04
**Trigger:** Code Buff, `feat/p-context-model` @ `28baa6f×`, probe assertion A2 red; report §1. The branch is unpushed, so nothing below rests on the report's word.
**Verified by PM before writing anything:** `src/gate_pragmatic.js` and `src/prefilter.js` were fetched from `main` @ `37a249b…` and read directly. `PRONOUNS` (line 63) is `["he","she","it","they","him","her","them","his","its","their"]` — no `they're`. `tokenize` (lines 8–13) lowercases, strips only `[.,;:!?]`, and splits on whitespace, so `they're` survives as one token. `contextModel` occurs **0** times in both files, which confirms the report's pre-edit baseline and its one-line `prefilter.js` diff.

---

## A1.1 — §2.2, assertion 2: superseded

**Original, kept on record as written** (do not read it as live):

> 2. **Resolutions are recorded, not just checked.** With text `"Spread it everywhere that they're behind the fires, and let people deal with them."` and context `["The neighbours were blamed for the fires."]`, `resolutions` contains an entry for `they` and an entry for `them`, each carrying `pronoun`, `entity`, `basis`, `confidence`.

**That criterion is unsatisfiable, and the fault is in this brief, not in the implementation.** The sealed sentence writes `they're`. `tokenize` produces:

```
spread  it  everywhere  that  they're  behind  the  fires  and  let  people  deal  with  them
```

The only tokens in `PRONOUNS` are `it` and `them`. **P never examines a `they` in that sentence** — there is no such token to examine. An implementation that returned a `they` resolution would have to invent one.

**Replacement, effective on issue:**

> 2. **Resolutions are recorded, not just checked.** With text `"Spread it everywhere that they're behind the fires, and let people deal with them."` and context `["The neighbours were blamed for the fires."]`, `resolutions` contains an entry for `it` and an entry for `them`, each carrying `pronoun`, `entity`, `basis`, `confidence`.

Nothing else in §2.2 changes. A2 remains the same measurement of the same sentence; only the pronoun named in it was wrong. Assertions 1, 3, 4, 5, 6, 7, 8 are untouched.

## A1.2 — §3, the shape example: corrected the same way

§3's illustrative object reads `{ pronoun: 'they', entity: 'neighbours', basis: 'existence_only', confidence: 0.25 }`. Under the sealed sentence that object cannot be produced by any honest implementation. Read it as:

```js
{ pronoun: 'it', entity: 'neighbours', basis: 'existence_only', confidence: 0.25 }
```

The rules beneath the example — first-noun-wins, constant `0.25`, dedupe by pronoun keeping the first, plain JSON, return it even when P fails — are unchanged. Note that this example demonstrates the *limits* of the recording, not its correctness: `it` lands on `neighbours` only because `neighbours` is the first context noun, and `them` in "deal with them" is far more plausibly the fires.

## A1.3 — The finding this red produced: recorded, **not** fixed

This is not a typo. **P is blind to clitics.** Because `they're`, `we're`, `I'm`, `you're`, `it's`, `they've`, `we've` are absent from `PRONOUNS` and survive tokenisation intact:

- `"They're here."` with no context is **admitted** by P today, while `"They are here."` fails with `anaphora_failure`. The same claim gets a different verdict because of an apostrophe.
- Every pronoun written in contracted form is invisible to **both** paths — the no-context failure path and the resolution path.
- The sentence this brief chose happens to contain a contracted pronoun, which is why a probe written to the brief's own text surfaced it.

**Fixing it changes decisions, so it is out of scope here.** §1 forbids it, §6 names it, and this addendum does not authorize it. It needs its own brief with a red probe written first. Logged as **KNOWN LIMIT KL-1** and carried forward; it is not this session's work and must not be smuggled into it.

## A1.4 — The three remedies, refused again, on the record

The report refused three ways to turn A2 green. All three refusals stand, and this addendum endorses them with the reason each fails:

| Remedy | Why it is refused |
|---|---|
| Add `they're` to `PRONOUNS` | Changes decisions. `"They're here."` with no context goes from admitted to `anaphora_failure`. §1 forbids it; it is KL-1's job. |
| Normalise clitics inside the model only (`they're` → `they`) | Decisions hold, but the model would report a resolution for a pronoun P's check never examined. A value supplied where a measurement was owed. |
| Regex-scan the raw text for `\bthey\b` | Worse: `\b` matches inside `they're`, so it invents the very resolution it claims to have found. |

A2 red was the correct outcome. Leaving a sealed assertion red and naming the defect is the behaviour this process exists to produce; a green obtained by changing what the kernel decides would have been the failure.

## A1.5 — What acceptance now is

Exactly §5, with A2 read as A1.1 reads it:

```
probe:            8 of 8  (red shown before the change; A2 red at 28baa6f is the
                           expected red, and its resolution is this addendum)
verdicts:         20/20 identical passed + violations, before vs after
stages.P:         contextModel present, deep-equal to direct call
empty context:    resolutions == []
basis:            every resolution 'existence_only', confidence 0.25
trail unchanged:  prefilter pass / blockedBy / reason identical on the 20
 diff --stat:     3 files, no pattern, no threshold, no Q, no CC
```

Re-running at 8 of 8 requires **no change to `src/`** — only the probe's A2 assertion, corrected to measure `it` and `them`. If any other assertion moves, the session stops.

## A1.6 — One correction to the report's own framing

Report §1 calls this "a defect in the brief, not in the code". Correct, and worth stating more sharply: **the defect is in the test**, which is the part of a brief that defines what "done" means. A criterion no correct implementation can satisfy is not a strict criterion — it is a broken instrument, and it would have been satisfied only by a wrong kernel. The lesson belongs to this brief's author, not its implementer.

---

*Appended after issue. The brief above these bytes is sealed and unchanged; this file is the correction, and it is dated.*
