# BRIEF 022 — a held port must fail even when it never answers

**Date:** 2026-12-16 · **Issued by:** PM Buff · **Base:** `50066fc` · **One job:** a listener on 7766 that accepts the connection and never replies produces the child's exit code at once, not a hang

---

## 1. The finding this brief answers

BRIEF 020 Addendum A1 closed the held-port case for a listener that **answers 503**. The PM repeated that control at `50066fc` and it passed as reported: exit 1 in 116 ms, `face exited before http://127.0.0.1:7766/health answered (code 1, signal none)`, and the face's own line `Port 7766 in use. Stop existing handler: pkill -f ghost_face`.

Then the same control with a holder that **accepts TCP and never answers**:

```
holder:  node -e 'require("http").createServer((q,r)=>{}).listen(7766,"127.0.0.1")'
run:     node tests/regression/run.js
result:  no FAIL line; output stops at "End to end"; killed at 20 s (exit 124)
```

Cause, read by the PM at `50066fc` in `tests/regression/run.js`: `localRequest()` opens an `http.request` with no timeout. `waitFor()` awaits that request before it can loop, so `server.exit` is never re-read and the 8000 ms loop deadline cannot fire. The face has already exited with code 1; the suite just never looks again.

This is pre-existing — the old loop had the same unbounded request — and it does not break A1's control. It is the same class the brief was written for: a dead child reported as a wait.

## 2. The red, as it now stands

1. Start an HTTP server on 127.0.0.1:7766 whose handler never calls `res.end()`.
2. Run `node tests/regression/run.js` with a 20 s outer limit.
3. **At base:** the suite hangs, prints nothing after `End to end:`, and is killed by the outer limit. That is the red.

## 3. What the repair is

Inside `tests/regression/run.js` only: bound each health request so that a request which is not answered returns control to the loop. The loop must still check the child's exit before each poll and must still fire its 8000 ms deadline; a request that has hung must count as "not ready" for that poll, not stop the loop.

## 4. Acceptance

| # | criterion |
|---|---|
| 1 | red shown at base: silent holder, suite hangs past 20 s, no `FAIL` line (output quoted) |
| 2 | after: same silent holder → exit 1 in **2 s or less**, printing `face exited before http://127.0.0.1:7766/health answered (code 1, signal none)` and the face's line `Port 7766 in use…` |
| 3 | 503-holder control unchanged: exit 1 at once, same words as at base |
| 4 | clean path: 3 runs, 19 passed 0 failed, readiness line printed |
| 5 | the wait timeout is still 8000 ms; no assertion name, order or count changed |
| 6 | `git diff --stat` names `tests/regression/run.js` only; `src/` untouched |
| 7 | belt 8/8, m_gate 9/9, shapes 6/6, corpus 0 held, guard digest `a4452705…` identical |

## 5. What this brief does not do

It does not add a dependency, change the ports, change any assertion, or touch the operator-token race (BRIEF 021, a different file and a different job).
