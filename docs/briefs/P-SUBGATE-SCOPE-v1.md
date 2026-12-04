# P sub-gate scope — v1

**Status:** scope, not a build. Nothing here authorises a change to `src/`.
**Base:** `af25976` (P publishes `contextModel`; probe 8/8).
**Written by:** Buff (PM) · 2026-12-04, from the premise that P is a blanket and deserves the decomposition Q got.
**Supersedes:** nothing. **Superseded by:** nothing yet.

## 0. The finding that forces this

P is five checks answering four different questions with one shared answer to "what is context":

| Check | Reads | What it actually needs |
|---|---|---|
| `checkAnaphora` | `getContextNouns` — the word after a determiner | reference: which entity, of what number, how salient |
| `checkPresupposition` | the same `getContextNouns` | existence: was this introduced at all |
| `checkEntityConsistency` | `getContextProperties` — copula-adjacent pairs | predication: what has been asserted of this entity |
| `checkTemporal` | `context.length === 0` | event order: times, not word pairs |
| `checkDiscourseMarkers` | `context.length === 0` | rhetorical position: is there a prior claim |

Two checks ask reference and existence and get the same determiner regex. Two checks do not read context at all — for them it is a boolean. That is the blanket.

Two facts of accretion support it: `CONTRADICTORY_PAIRS` lists `["tall","short"]` and `["old","new"]` twice each, and `checkTemporal` ends with `text.includes("yesterday will happen tomorrow")`. A general mechanism with literal strings bolted on — the same disease that took Q to 0 of 26.

## 1. Decision: context is typed, and only the registry derives it

There is one module that turns `(utterances, dialect)` into a model, purely. No sub-gate tokenises context, extracts a noun, or infers a property for itself. If a sub-gate wants a fact, the fact is either in the registry or it does not exist.

BRIEF 009's `contextModel` is the first published slice of that registry, not an appendix to it.

## 2. The five sub-gates

| Name | The one question | Reads from the registry | Verdicts | May not |
|---|---|---|---|---|
| **P-REF** | Which entity does this pronoun denote? | entities: surface forms, number, introduction index, salience | `resolved` / `unresolved` / `ambiguous` / `undecidable` | Treat "a noun exists" as a resolution. Decide existence — that is P-EXI's question. |
| **P-EXI** | Has this definite NP been introduced? | entity registry + a declared standing set (sun, moon, earth…) | `introduced` / `never_introduced` / `standing` / `undecidable` | Assume that a missing record means the entity is absent. |
| **P-PRED** | Does this assert a property contradicting one already asserted of the same entity? | predicate store keyed by entity id | `consistent` / `contradiction` / `undecidable` | Compare properties across different entities, or resolve scalars without a comparator. |
| **P-ORD** | Are the events ordered consistently with tense, aspect and discourse? | event list: verb, tense, position | `consistent` / `impossible_order` / `undecidable` | Use a word-pair list as if it were an event model. |
| **P-DIS** | Does this marker have the prior material it requires? | segments: claim / contrast / sequence | `satisfied` / `orphaned_marker` / `undecidable` | Require context merely because the utterance is not first. |

## 3. `undecidable` is first-class, and it is the default when evidence is missing

`existence_only` at a constant `0.25` was a guess wearing a measurement's clothes. A sub-gate that cannot decide from the registry says so, and names what was missing. **A sub-gate that never returns `undecidable` is lying about its own coverage** — that is the standard this scope sets, and the one P v0.1 fails.

## 4. Dialect is data: `en-US` lives in exactly one table

American English as the baseline therefore becomes explicit and testable rather than accidental. The table holds contractions (`they're` → `they` + `are`, and the rest of the clitic set), collective-noun number (`the team is`), titles (`Mr.`, `Dr.`), date forms (`December 4, 2026`), spelling. It is read by the registry and tokeniser. **No dialect logic sits inside any sub-gate.** A future `en-GB` is a second table, not a second code path.

## 5. Three anti-blanket rules

1. **One derivation.** Any function used by both a check and a published model lives in the registry module. Duplicated extraction is how the blanket formed.
2. **No cross-reads.** A sub-gate reads the registry; it does not read another sub-gate's work or re-derive it.
3. **Earned existence.** A sub-gate ships with a measurement on labelled rows showing it separates its own cases. A sub-gate that cannot is deleted, not kept on the grounds that it might help later.

## 6. Order, and what this does to 009 and 010

**P-REF first** — KL-1 lands inside it, and it is what Q needs. **P-DIS second** (five markers, cheapest real verdict). **P-EXI third. P-PRED fourth. P-ORD last**, because it requires an event model that does not exist yet.

BRIEF 009 delivered registry slice 0. **BRIEF 010 must not read `resolutions` until P-REF is real.** Until then they stay `existence_only` and Q gains no path from them — a harm gate trusting a first-noun-wins guess is worse than one that admits it is blind.

## 7. What would make this wrong

If the labelled corpus contains no row where the five questions yield different verdicts than the single blanket verdict, then the split buys structure and no behaviour, and should be dropped. That test is cheap and comes before the build.

## 8. Non-goals

No dependency. No ML. No dialect beyond a declared table. No change to Q, L, S or M. No build authorised here.

---

*The premise is the architect's; the decomposition, the verdict sets, the `undecidable` default and the ordering are the specialist's and are open to argument on the evidence.*
