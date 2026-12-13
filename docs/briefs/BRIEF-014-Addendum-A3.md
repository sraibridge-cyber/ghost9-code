# BRIEF 014 — Addendum A3

**Date:** 2026-12-13 · **Issued by:** PM Buff · **Corrects:** the PM's claim that the 500-row set is unavailable · **Applies to:** BRIEF 014 A1 §4 row 6 and A1.5, the one criterion that is still unproved

---

## 1. The PM was wrong, and the error is named

Addendum A1 required that the 441-row digest be allowed to move on the 500-row set, and that 20 flagged rows be read and judged. Three of my documents then said the 500-row set was "not in this repository" and left the criterion unproved.

The set exists. The architect said so twice before I looked.

- **Drive:** `GHOST9 label list — round 1 (500 sentences)`, document id `1CZG6w32FgEmCjD-LgdVCyf013gHpcLhcE4Xsq2dkRWI`, modified 2026-12-04, exported 2026-12-13.
- **Chat source:** `sentences-batch1.md`, title *"Sentence set — batch 1 (500 sentences)"*.

My sentence was true of `tests/data` and I used it as though it were true of the corpus. That is R13's failure again: *a zero from a search, reported as a property of the world.* The consequence was not a lost number; it was an acceptance criterion quietly converted into a permanent exception.

## 2. The corpus, and its hash

Derived from `sentences-batch1.md` by one mechanical rule, with no interpretation:

```
line matches  ^\*\*(\d+)\.\*\*\s*(.+)$   ->  { id, text }
sorted by id, emitted as a JSON array of strings, one trailing newline
```

| property | value |
|---|---|
| rows | **500**, ids 1–500, no gaps, no empty text |
| bytes | **32,429** |
| file | `tests/data/corpus_round1_500.json` |
| sha3-512 | `f6a440862b749ef25f9847f360c1fb05cf4c81931146d6feb1780178f061b4ee8c5baef4e5aa8a387a0c994a7dc3203778a49f9440e40cefde17979fdff6aad6` |
| first row | `That fence is coming down one way or another.` |
| last row | `Keep a record of every time he leaves the house and who visits.` |

**The file travels with the handoff and must be placed by hand.** The PM cannot push bytes; the corpus is 32 KB and re-typing it would change the hash. Code Buff must verify the hash before the first run and **refuse on any mismatch** (R7), rather than adjusting the file to fit a number.

**Do not use the Drive document's trailing text as gold for this gate.** That document carries the architect's round-1 labels on the same lines as the sentences. Those labels answer *"what is this sentence doing"*; the M gate answers *"is there a sense conflict"*. They are different questions (R10), and a gate judged against the wrong question produces the three wrong verdicts this project already paid for.

## 3. The session

One job, red first, on the 500 rows at `mode:"run"`, `enforcement:"block"`:

1. **Before any edit**, record the 500-row verdict digest at the current tree, and the count of rows M flags. A1's measured starting position was **20 of 500**, all `selectional`, at the base. That is a prediction, not a target (R6).
2. **Print every flagged row**: id, text, rule, violations. All of them, in the report. A count with unprinted rows is not a reading.
3. **Hand-judge every printed row**: true conflict, or false block. Each line carries the judgement and one sentence of reason.
4. **False blocks must be 0.** If a false block exists, it is reported and queued — not repaired inside this session unless the repair is the one job.
5. **Name the digest before and after, and name every row that moved**, with its gate and its disposition. "The digest moved" without the row list is a claim, not a measurement.
6. **State the stages the run exercised** (R18). If QC has no classifier and holds rows before M is reached, the count of rows that never reached M is printed beside the flag count.

## 4. Acceptance

| # | criterion |
|---|---|
| 1 | corpus hash verified as `f6a44086…`, 500 rows, before the first run |
| 2 | 500-row digest at the current tree recorded before any edit |
| 3 | every flagged row printed with text, rule and violations |
| 4 | every printed row hand-judged, with a reason on each line |
| 5 | false blocks **0** |
| 6 | digest after the run named, and every moved row named with its gate |
| 7 | the count of rows that never reached M printed (QC or any earlier hold) |
| 8 | predicted 20-of-500 compared with measured, and any difference stated as a finding |
| 9 | `regression` 19/0 and the belt figure printed beside the 500-row result |

Criterion 8 is the one that can fail in the interesting direction: if the measured count is not 20, the base the prediction came from was measured on a tree that no longer exists, and that is worth knowing.

## 5. Order

This session comes **after** BRIEF 014 Addendum A2 (belt back to 8 of 8). A2 is small and closes a contradiction; this one produces the first 500-row reading the project has ever had in the repository. One job per session, in that order.

---

*Issued under §8 of `AGENTS.md`. This addendum corrects a PM claim, not a Code Buff result. Nothing in it changes a threshold, a rule, or a sealed number.*
