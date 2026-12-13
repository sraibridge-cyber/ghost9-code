# LAYER-TAU — Addendum A4

**Date:** 2026-12-13 · **Adds:** verification at the point of use · **Amends:** nothing · **Changes:** no threshold, no formula

---

## 1. The rule, and its arithmetic

AGENTS.md §12, R21: *nothing is confirmed by who said it.* A document is a claim about a moment; the tree has moved since. A config read at startup is a claim about startup. A threshold copied from a calibration file is a claim about that file.

The kernel already has the right instinct in the right place: 016 writes a hash for every stage part, so a record can be checked later. What it does not have is a check **at the moment a number decides**. Today a value is read, held in memory, and used minutes later as though nothing could have changed.

## 2. What each empirical row now records

| field | what it is |
|---|---|
| `config_path` | the file the number came from |
| `config_hash` | sha3-512 of those bytes, taken **at the moment of use** |
| `read_at` | the timestamp of that same read |
| `bound` | the number as read |

The rule: `config_hash` and `read_at` must come from **one act of reading**. A hash computed at boot and paired with a value used later is two claims pretending to be one — the same defect as `mu = 0.943` in another costume.

## 3. What a mismatch does

If the file has changed since the record was written, the layer reports **UNKNOWN** and holds the item. It does not re-read silently and continue: a number that changed under a verdict is a finding, not a refresh.

That is R9 applied to configuration rather than to evidence, and R21 applied to the kernel rather than to me.

## 4. Why this is not ceremony

The project has already been bitten twice by a value that was right when it was written and wrong when it was used:

- `0.9430`, an illustration in the architect's guide, became a pass boundary in code — nobody checked the sentence against its context at the point of use.
- `mu = 0.943` at `merkle_bonsai.js:35,119` fills missing evidence with a passing number — a default standing in for a reading.

Both are the same failure as trusting a document because it is the architect's, or trusting a report because it is a teammate's. **The check has to happen where the decision happens.**

## 5. What L1 carries

Every row of the layer table gains `config_path`, `config_hash`, `read_at`. A row without them is `UNKNOWN`, exactly as a row without `replication` is. The table becomes a set of claims that can be re-checked by anyone with the repository, which is the only kind of claim this project accepts.

---

*Appended under §8 of `AGENTS.md`, under R21 — nothing is confirmed by who said it. The number must be checked where it decides, not where it was first seen.*
