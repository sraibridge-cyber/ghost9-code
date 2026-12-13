# BRIEF 020 — Addendum A1

**Date:** 2026-12-13 · **Issued by:** PM Buff · **Supersedes:** BRIEF 020 §3 and §4 · **Keeps:** §1's reporting defect, §2's do-nots, §5's ordering

---

## 1. The red did not reproduce, on either machine

BRIEF 020 was issued on a measurement I made once: five runs two seconds apart, three failed. Code Buff ran five back-to-back runs with **no sleep at all** — gaps of about 0.8 s, shorter than mine — and all five passed, in 819 ms each.

I re-ran the same shape here, three ways:

| condition | result |
|---|---|
| five back-to-back, no sleep (gaps ~0.8 s) | **5 of 5 passed**, 728–872 ms each |
| children alive after a completed run | **none**; no listener on 7766 or 7767 |
| a port held by another listener | **fails**, every time — and says the wrong thing |

So the gap is not the variable, and my earlier 3-of-5 result does not reproduce under any condition I can state. **A finding I cannot reproduce on demand is not a red**, and a brief whose first acceptance criterion is already green before the change proves nothing. Code Buff stopped at §3 exactly as instructed. That is R2 and R12 working.

What I will not do is pretend the 3-of-5 run did not happen. It did, on a busy machine, and it is recorded in `ACCEPTANCE-019` §3. It is now marked **unexplained**, not explained. Naming the mechanism stays the job of whoever finds a condition that makes it fail twice.

## 2. The defect that does reproduce

Both machines, one command, no timing:

```
hold 7766 with any listener that does not answer 200
run the suite
-> FAIL end to end: timed out waiting for http://127.0.0.1:7766/health
19 passed, 1 failed
```

The face child cannot bind, so it exits — and the suite waits eight seconds against a process that is already dead, then reports a timeout. It never reads the child's exit code and never prints a word the child said. **The suite does not know why its server is missing, and does not ask.**

That is the defect worth a brief. It is deterministic on any machine, it has a negative control, and it is the same class the project keeps paying for: *a status reported outside its scope.*

## 3. The red, as it now stands

1. **Held-port control.** Hold 7766 with a listener that answers 503. Run the suite.
   **Required before the change:** it prints `timed out`. That is the red, and it is the same on every machine.
2. **No timing condition is required.** Do not add a back-to-back criterion unless the change itself touches the handover between runs, and then only if that criterion can be shown failing first.

## 4. Acceptance, replacing BRIEF 020 §4

| # | criterion |
|---|---|
| 1 | red shown: held port produces `timed out` before the change |
| 2 | after the change, the same control produces **the child's exit code and its last output** — `address in use`, or the child's own words — and fails at once rather than after 8 s |
| 3 | 19 assertions unchanged in name and order, all passing on the clean path |
| 4 | every failure path prints the child's last five lines and its exit code |
| 5 | the readiness time is printed on success |
| 6 | `src/` untouched: `git diff --stat` names only `tests/` |
| 7 | belt 8/8, m_gate 9/9, shapes 6/6, 500 rows → 0 held, all unchanged |
| 8 | the 3-of-5 timing failure is **not** claimed as fixed. If it happens again in ten runs, report it as a separate finding with the conditions |

Criterion 2 is the whole brief: the failure must name its cause instead of its symptom.

## 5. What is withdrawn

§3 row 1 (five back-to-back runs) as a required red, and §4 criterion 3 (ten consecutive back-to-back runs) as an acceptance. Both pass today. A criterion that is already green before the change is not an assertion — it is a decoration.

Everything else stands: capture the children, check the exit code, do not raise the timeout, do not touch `src/`.

---

*Issued under §8 of `AGENTS.md`. The PM's measurement was weaker than the claim built on it; this addendum narrows the claim to what two machines can reproduce and keeps the defect that matters.*
