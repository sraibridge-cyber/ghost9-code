# BRIEF 020 — the regression harness stops lying about readiness

**Date:** 2026-12-13 · **Issued by:** PM Buff · **Base:** `fd62bee` · **One job:** the suite that reports "19/0" must stop failing on a race and must say why when it fails

---

## 1. The finding this brief answers

F5 in `docs/validation/ACCEPTANCE-019-2026-12-13.md`, measured by the PM at `1fad652`:

| condition | result |
|---|---|
| 5 runs, 2 s apart | **3 failed** — every one on `timed out waiting for http://127.0.0.1:7766/health` (or `:7767`), never on an assertion |
| 5 runs, 3 s apart | 5 passed |
| both servers spawned directly and polled | ready in **163–179 ms**, 5 of 5 |

The servers are ready in a sixth of a second. The suite waits 8 seconds. So the wait is not the problem — the handover between runs is.

Four facts about the harness, each visible in `tests/regression/run.js`:

1. Both servers are spawned with `stdio:'ignore'`, so a server that dies on startup says nothing.
2. No child exit code is ever checked. A process that exits immediately looks exactly like one that is still starting.
3. `cleanup()` calls `kill()` and returns; nothing waits for the socket to be released.
4. The ports are fixed at 7766 and 7767, so a run that has not finished dying blocks the next run.

**A suite that throws away the child's last words, then reports a timeout, is reporting the wrong thing.** That is why this is a brief and not a note: every brief in this project quotes `regression 19/0` as evidence, and that number currently depends on how fast the previous run died.

## 2. What to do, and what not to

Do:

1. **Capture the children.** Pipe `stdout` and `stderr` into buffers. On any failure, print the last five lines of each child before the error.
2. **Check the exit code.** If a child exits before health answers, fail immediately with its code and its last output — never wait out the clock.
3. **Wait for exit in cleanup**, or allocate a free port per run and pass it in. Either closes the race; the report names which was chosen and why.
4. **Print the wait that was needed** on success, so the next reader can see the margin.

Do not:

- change any of the 19 assertions, their order, or their names;
- change `src/` — not one line;
- raise the timeout as the fix. A longer wait hides a dead server; it does not report it.

## 3. Red first

Before the change, show the defect:

- **five back-to-back runs, no sleep between them**, and print the five results. The current harness is expected to fail at least one. If it passes five of five, say so and stop — the finding is machine-specific and the brief is withdrawn rather than guessed at.
- a **negative control**: start a server on 7766 by hand, then run the suite. It must fail, and it must fail saying **address in use** (or the child's own message), not "timed out".

## 4. Acceptance

| # | criterion |
|---|---|
| 1 | red shown: back-to-back runs, with the failures printed |
| 2 | negative control: a held port produces the child's message, not a timeout |
| 3 | **10 consecutive back-to-back runs, 0 failures** |
| 4 | 19 assertions, same names, same order, all still passing |
| 5 | every failure path prints the child's last lines and its exit code |
| 6 | the readiness time is printed on success |
| 7 | `src/` unchanged: `git diff --stat` names only `tests/` |
| 8 | the other suites are unaffected: belt 8 of 8, m_gate 9 of 9, shapes 6 of 6, corpus 500 → 0 held |

## 5. Why this comes before the layer table

L1 (BRIEF 018) will change how every gate reports, and its evidence will be a `regression 19/0` line. A harness that is right 60% of the time would give L1 a number that cannot be trusted in either direction — green when it is broken, red when it is not.

Fix the instrument before using it to measure the next thing.

---

*Issued under §8 of `AGENTS.md`. No threshold, no gate, no `src/` file. The job is to make the instrument tell the truth about its own failures.*
