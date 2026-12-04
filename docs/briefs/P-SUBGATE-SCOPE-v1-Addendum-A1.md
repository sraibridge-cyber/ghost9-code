# P sub-gate scope — Addendum A1: stores per gate, each aspect canonically simplest

**Amends:** `P-SUBGATE-SCOPE-v1` (5,819 B, `7ec51408…9fad7ea978`). Append-only: the scope's bytes are unchanged; this names what it got wrong.
**Issued by:** Buff (PM) · 2026-12-04 · at the architect's direction: *each gets a store*, and *revert each aspect to its simplest form*.

## A1.1 — §1 is superseded: not one registry, one store per gate

v1 proposed a single registry every sub-gate reads. That recreates the blanket one level up: a shared blob is how `getContextNouns` came to answer four different questions. Replaced by:

| Gate | Its store | What the store holds | Must not |
|---|---|---|---|
| **P-REF** | reference store | entity records: canonical surface form, number, first-seen turn | write another gate's store |
| **P-EXI** | existence store | introduced entity ids + a declared standing set (sun, moon…) | infer existence from having a record |
| **P-PRED** | assertion store | (entity id, property, polarity, turn) | compare across entity ids |
| **P-ORD** | event store | (verb lemma, tense bucket, turn) | order events that share no marker |
| **P-DIS** | segment store | (marker, kind claim/contrast/sequence, turn) | require context merely because it is not first |
| **P-Primary** | routing store | the decision table: which sub-gate spoke → pass / hold / fail | make a judgment no sub-gate made |

**One writer per store.** A gate writes its own and reads only its own. Nothing is shared, so nothing can be re-derived by accident, and there is no second copy to drift. `contextModel` (BRIEF 009) becomes the published slice of the **reference store**, not an appendix to a blob.

**P-Primary owning a store is the substantive part.** Today the composition is implicit — any violation means fail — so the gate cannot say *why* it decided. Making the routing table a readable store means the composition is inspectable, and the third verdict (`hold`) has somewhere to live.

## A1.2 — “American English” is not a thing to model. Each aspect gets one simplest form.

v1 proposed an `en-US` profile table. Wrong unit: American English is not one object, so a profile invites enumeration and enumeration never finishes. Instead each aspect is flattened to one canonical form on the way into a store, and the store never holds a variant.

| Aspect | Simplest form | What is lost, and it is stated |
|---|---|---|
| contraction | its words (`they're` → `they` `are`) | nothing — same content |
| punctuation | stripped | elision, deliberate |
| case | lower | proper-noun identity, accepted in v1 |
| plural | ends in `-s` ⇒ plural, else singular | irregulars (`children`, `mice`) will read singular |
| tense | past / present / future by suffix+aux list | aspect (perfect, progressive) not distinguished |
| collective noun | singular (`the team is`) | British agreement unsupported, declared |
| title | token without period (`Dr.` → `dr`) | nothing material |
| date | not parsed in v1; only `before`/`after`/`then` ordinals | absolute time unsupported |
| unknown variant | left as-is and named `unknown` | never guessed |

The rule that makes this safe: **canonicalisation is lossy on purpose, and every place the loss could change a verdict returns `undecidable` instead of a guess.** An irregular plural is exactly such a case; so is an unparsed date.

## A1.3 — The consequence that matters: each gate becomes testable by fixture

The §7 test failed because the labelled corpus is isolated sentences — no event store, no assertion history, no prior segment, so three sub-gates never fire and the split could not be decided either way. A gate with its own store does not need that corpus: hand it a store and a sentence.

```
P-ORD: events [(died, past, 1), (born, past, 2)] + "she died then she was born"
       → impossible_order        (no corpus needed)
P-PRED: assertions [(door, open, +, 1)] + "the door is closed"
       → contradiction
P-DIS: segments [(claim, 0)] + "However the vote passed"
       → satisfied, and with segments [] → orphaned_marker
```

That is how the split gets decided: **per-gate fixtures, each with a positive and a negative case, written before the gate.** A sub-gate that cannot separate its own fixture pair is not ready, and the corpus is not consulted to rescue it.

## A1.4 — What v1 keeps, what it drops

- **Keeps:** five questions, distinct verdict sets, `undecidable` first-class, no cross-reads, earned existence, P-REF first, 010 may not read `resolutions` until P-REF is real.
- **Keeps:** the falsification clause — if no case separates the questions, the split buys nothing.
- **Drops:** the single shared registry (§1), the `en-US` profile table (§4). Both replaced above, neither left standing.
- **Unchanged:** no dependency, no ML, no Q change, no build authorised by this file.

---

**Correction, same day.** The first version of this addendum (commit `84f114c`) printed the scope's digest as `7ec51408…b01a6b5a8`. That fragment is a genuine substring of the real digest, lifted from the middle instead of the end — which is why it looked plausible and was still wrong. The digest is `7ec51408…9fad7ea978`, 5,819 bytes, and `P-SUBGATE-SCOPE-v1` re-hashed to it before this line was written. No other content changed. Recorded rather than quietly overwritten, because a mistyped hash that appears to check out is the failure this project exists to catch.

*Addendum, not an edit. The premise is the architect's; the store shapes, one-writer rule, canonical forms, loss declarations and fixture rule are the specialist's.*
