# BRIEF 014 — Addendum A4

**Date:** 2026-12-13 · **Issued by:** PM Buff · **Corrects:** A3, which said the corpus "travels with the handoff" and then did not travel · **Applies to:** A3 §2 and the start of the A3 session

---

## 1. The PM did not hand over the file

A3 told Code Buff to verify `f6a44086…` and run the 500 rows. A3 also said the file "travels with the handoff". It did not. The JSON exists in the PM's chat sources and nowhere else; the repository has never contained it.

Code Buff searched, found nothing, and **stopped at A3 §2 without inventing a corpus or retyping text to fit a hash.** That is R7 and R5 working. It also refused to treat the Drive document as a substitute, because in that document the sentence and the architect's label sit on one line with nothing between them — correct, and the reason this addendum exists.

The PM cannot push a 32 KB file from a chat. `AGENTS.md` §5 already gives the remedy: *when bytes cannot cross a boundary, re-issue them and prove behavioural identity rather than re-typing them and hoping a hash agrees.* This is that re-issue.

## 2. The transport: 500 lengths

`tests/data/corpus_round1_500.lengths.json` holds 500 integers, 1,503 bytes, sha3-512 `6a4a6a17a0957901c913f20cfc3b87d92534dce07d99ff6f099a697613b093a8f49bcb05aecf6a4777a7b118fe5608685975033f77784e4cae2ce00303d399f4`. Integer *k* is the character length of sentence *k* after the line prefix is removed and the line is trimmed.

Measured on the architect's export: **500 values, sum 30,927, min 25, max 101.**

The table is not a summary. It is the only information missing from the Drive document: where each sentence ends and the label begins. **100 of the 500 Drive lines carry a trailing label; 400 are the sentence exactly.** The lengths separate all 500 without one judgement call.

## 3. The procedure, exactly

1. Export `GHOST9 label list — round 1 (500 sentences)`, id `1CZG6w32FgEmCjD-LgdVCyf013gHpcLhcE4Xsq2dkRWI`, as **plain text**.
2. Strip a leading BOM. Replace every `CRLF` with `LF`.
3. Keep lines matching `^\s*(\d+)[.)]\s+(.+?)\s*$`, sort by the number, expect **500** rows numbered 1–500.
4. For row *k* (1-based): trim the captured text, then take its **first `L[k-1]` characters**. That is the sentence.
5. Emit `JSON.stringify(sentences) + "\n"` and place it at `tests/data/corpus_round1_500.json`.
6. Check, in this order:

| check | value |
|---|---|
| rows | 500 |
| bytes | 32,429 |
| sha3-512 | `f6a440862b749ef25f9847f360c1fb05cf4c81931146d6feb1780178f061b4ee8c5baef4e5aa8a387a0c994a7dc3203778a49f9440e40cefde17979fdff6aad6` |
| lengths sum | 30,927 |

**If any check fails, stop and report the bytes you produced.** Do not adjust a length, do not split a line by eye, and do not re-export until a hash agrees — that is the failure §5 of `AGENTS.md` names outright.

## 4. Why this is not a workaround

A rebuild that reproduces the same hash from a different starting point is a stronger proof than a copied file: it shows the corpus is a function of the architect's document and the length table, with no hand in the middle. The corpus is still the same 500 sentences; only the road they travel changed.

## 5. Then the session

After the hash matches, A3 §3 and §4 apply unchanged: digest before, every flagged row printed, every printed row hand-judged, false blocks 0, digest and moved rows named, rows that never reached M counted, and the predicted 20 of 500 compared with the measured count as a finding.

## 6. What this addendum does not change

No threshold, no rule, no sealed number, and no acceptance criterion. It replaces one sentence of A3 — "the file travels with the handoff" — with a procedure that can be checked on the other side.

---

*Issued under §8 of `AGENTS.md`. The error corrected here is the PM's, twice: the absence claim in A1, and the handoff that was promised and not made in A3.*
