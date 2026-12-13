# LAYER-TAU — Addendum A3

**Date:** 2026-12-13 · **Amends:** A1 §3 (the empirical class) · **Adds:** a replication field to every measured bound · **Changes:** no formula, no threshold, no number

---

## 1. Why the kernel needs this

A1 says the empirical class is filled by a measurement and must carry **dataset, rows, method, sealed/spent, date**. It does not say how many times the measurement has to be seen.

That omission is not theoretical. In one day the PM turned three single sightings into three confident sentences — a missing ceiling, a missing corpus, a failing test suite — and each fell over when a second party looked. Every one of those errors came from the same gap: **one observation treated as a property.**

The kernel has the identical gap in its own admission rule. A threshold fitted once on one split, confirmed against nothing, can block today. That is the machine doing what I was doing, in arithmetic instead of prose.

## 2. What changes

Every empirical bound carries two more fields, beside the ones A1 already requires:

| field | values | meaning |
|---|---|---|
| `replication` | a named second observation | the second run, machine, split or observer — named, never implied |
| `reproduced` | `yes` \| `no` \| `unexplained` | what the second observation found |

And the rule that reads them:

1. **`reproduced: yes`** — the bound may judge. It blocks or admits as configured.
2. **`reproduced: no`** — the bound is **not a bound**. It returns to `proposal` status and cannot affect a verdict.
3. **`unexplained`** — the bound reports **UNKNOWN**, and `UNKNOWN` holds the item. It is not allowed to block, and it is not deleted; the conditions that produced it stay in the record.

A bound whose `replication` is empty is treated as `unexplained`. There is no default that turns a missing second sighting into `yes` — that would be R9 broken in the same way `mu = 0.943` broke it.

## 3. A fitted τ is a proposal until a second split agrees

The layer rule is `R(S) = μ_R ≥ τ_R`. `τ` is the one fitted field. The fitting must now be described in two parts:

- **fit** on one split, and
- **confirm** on a split the fit never saw.

A τ that was fitted and confirmed on the same rows is a **proposal**. It may be reported, compared and charted. It may not judge.

**This is not a new burden; it is the standard the architect's own §6 already sets** — *"score clustering alone cannot determine an acceptable threshold"* — applied to the number that came out of the clustering.

## 4. What this says about the numbers we already have

| number | replication today | status after A3 |
|---|---|---|
| QC toxicity `0.007265` | dev FPR 0.8% on one set, holdout recall 0.80 on 40 rows — **two sets, two roles** | **confirmed**, and the model every gate owes |
| CLF, LM, HV thresholds | each has a calibration file with dev and holdout figures | confirmed where the file names both |
| CC v4 fitted τ `0.2431` | fitted on one set; admits 3 of 4 fabricated rows; AUC 0.500 on GOOD vs FALSE | **proposal** — it may not judge anything until a second split confirms it |
| the ten stored thresholds | floors, mostly with no dataset named at all | `proposal` until a dataset and a replication are named |

Nothing in `src/` changes today. What changes is what the layer table may claim: a floor with no second sighting is a number in a file, not a threshold of the system.

## 5. What this addendum requires of L1

BRIEF 018 phase 1 builds the layer table. Every row it emits carries `replication` and `reproduced`, or the row says `UNKNOWN`. A table that lists ten thresholds with no replication column is a table of proposals presented as rules — the exact defect this addendum exists to prevent.

## 6. What is not decided here

It does not decide which τ should be refitted, which split should serve as the confirmation set, or what an acceptable confirmation bar is. Those are measurements, and each gets its own brief with its own red.

---

*Appended under §8 of `AGENTS.md`, under R19 — one sighting is not a rule — and under R20 — fix the instrument before you measure with it. The kernel now asks of a threshold what the PM is now required to ask of himself: how many times did you see it?*
