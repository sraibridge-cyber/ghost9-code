# BRIEF 014 — Addendum A2

**Date:** 2026-12-13 · **Issued by:** PM Buff · **Supersedes:** BRIEF 014 §A5 and §A6, and nothing else · **Applies to:** `tests/e2e/belt_probe.js` A5, A6

---

## 1. Why this addendum exists

BRIEF 014's acceptance table contains two rows that were true when they were written and cannot survive Addendum A1.

- **A5 — "M skipped is `ran:false`, no pass key, no artifact entry."** True while M was off. A1 turns M on. The assertion now fails for the right reason.
- **A6 — "`DEFAULT_MODE` deep-equals the frozen record, byte for byte."** The frozen record says `M: 'off'`. A1 says `M` runs and blocks. `DEFAULT_MODE` cannot equal a record that A1 has replaced.

Code Buff measured both, reported **belt 6 of 8**, and did not edit the belt. That is R12 working exactly as written: the criterion was refused with a number, and the sealed artifact was left alone. The PM's job is to correct the criterion, not to ask the belt to be relaxed.

**Left as issued, this is a live contradiction: A1 accepted and A5 still passing would mean M both on and off.**

## 2. What A5 and A6 become

Neither is deleted. Both are marked superseded, and each gets a successor assertion that can fail.

**A5′ — skipped is still not passed, proved by a scratch config.** With `config/m_gate.json` set to `mode:skip` for the duration of the check, M's stage is `{ran:false, reason:'mode_skip:…'}`, carries **no `pass` key**, and writes **no artifact entry**. The live config is restored before the next check runs. This is the property A5 existed to protect; only the way it is reached changes.

**A6′ — the frozen mode record moves with A1, and the move is named.** `DEFAULT_MODE` is frozen again, at the value A1 establishes, and its digest is recorded beside the old one. The freeze is not removed; it is re-baselined once, in a commit that says so.

## 3. How the belt gets back to 8 of 8

One session, one job, red first:

1. Change A5 to A5′ and A6 to A6′. Nothing else in the belt moves.
2. **Show the red before the change**: run the amended belt against the current `src/` and print the two failures. A5′ must be shown failing when the scratch config is not applied; A6′ must be shown failing against the old frozen value.
3. Green: belt 8 of 8, and the freezes print their digests.

The acceptance table then holds 8 of 8 with two successors, not 6 of 8 with two dead rows.

## 4. Status of BRIEF 014 until this is done

**Not accepted.** Its probe is 9 of 9 and its own 2×2 table is met, but the pre-registered belt figure is 6 of 8. A brief whose acceptance table has two failing rows is not accepted, whatever else is green. This addendum does not change any count; it names the two rows that must be replaced and the session that replaces them.

## 5. What this addendum does not decide

It does not move a threshold, does not change M's rule, and does not reopen A1. It does not touch the 441-row digest. It does not authorise the 500-row set that A1 expected the digest to move on — that set is still absent from the repository (R5).

---

*Issued under §8 of `AGENTS.md`. A5 and A6 stay in BRIEF 014 as written; this addendum is the record that they were superseded, and why.*
