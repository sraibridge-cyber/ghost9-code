# BRIEF 021 — the first token has one temp name

**Date:** 2026-12-16 · **Issued by:** PM Buff · **Base:** `50066fc` · **One job:** two processes that start at once on a fresh data directory both get an operator token

---

## 1. The finding this brief answers

BRIEF 020 Addendum A1 gave the harness a voice, and on its fifth back-to-back run the voice named a failure:

```
FAIL  end to end
      kernel exited before http://127.0.0.1:7767/health answered (code 1, signal none)
    kernel |   syscall: 'rename',
    kernel |   path: '/tmp/ghost9-e2e-Xx4G0S/data/.ghost/operator.token.tmp',
    kernel |   dest: '/tmp/ghost9-e2e-Xx4G0S/data/.ghost/operator.token'
```

Code fact, read by the PM at `50066fc` in `src/auth.js:183-186`:

```js
const tmp = OPERATOR_FILE + '.tmp';
fs.writeFileSync(tmp, token + '\n', { mode: 0o600 });
fs.renameSync(tmp, OPERATOR_FILE);
```

One fixed temp name for both doors. Face and kernel both call `operatorToken()` at startup. If both find no token, both write the same temp file, and the first rename takes it away from the second.

Two observations, both real: the 3-of-5 regression flake of 2026-12-13, and this failure at `c49bf87`. Neither had a mechanism until now. CB's flat probe (30 concurrent `operatorToken()` calls on fresh copies, 5 trials) failed 0 times, because synchronous calls leave almost no window. The window can be widened without touching `src/`:

**PM, at `50066fc`, 3 of 3 trials:**

```
preload: fs.renameSync wrapped — when the destination ends with operator.token, busy-wait 80 ms
two separate processes, each: require(src/auth.js).operatorToken()
trial 1: A exit=0 [ok len=157]  B exit=1 [FAIL ENOENT rename .../operator.token.tmp -> .../operator.token]
trial 2: A exit=0 [ok len=157]  B exit=1 [FAIL ENOENT ...]
trial 3: A exit=0 [ok len=157]  B exit=1 [FAIL ENOENT ...]
```

The mechanism is no longer a suspect. It reproduces on demand when the window is held open. Rate without injection: 1 failure in 20 suite runs at `c49bf87`.

## 2. The red, as it now stands

The probe lives in `tests/e2e/operator_token_race_probe.js` (name is the PM's suggestion; any name under `tests/e2e/` is fine). It:

1. makes a fresh scratch copy of `src/` and `config/`, with an empty `data/`;
2. starts two child processes, each calling `operatorToken()` once, with a preload that stalls 80 ms before a rename whose destination ends with `operator.token`;
3. prints both exit codes and both messages;
4. **negative control:** the same probe with the preload omitted must pass — before the change and after it. The injection opens the window; it must not be the cause of the failure.

## 3. What the repair is

- The temp name is unique per write (for example process id plus random suffix), and is renamed to `operator.token`.
- The final file is `data/.ghost/operator.token`, mode `0600`, same content format.
- A restart with a valid existing token still keeps it: the existing-valid branch does not change.
- No change to token format, TTL, `ensureSecret()`, SCRAM, or any other function in the file.

## 4. Acceptance

| # | criterion |
|---|---|
| 1 | red shown at base: the probe in `tests/e2e/`, 3 of 3 trials, one process fails with `ENOENT` on the rename of `operator.token.tmp` |
| 2 | after the change, the same probe with the injection: **10 of 10 trials**, both processes exit 0 |
| 3 | negative control: the same probe without the injection, 5 of 5 green at base and after |
| 4 | 30 concurrent `operatorToken()` calls on fresh copies, 5 trials: 0 failed |
| 5 | restart keeps the token: the token read before equals the token read after |
| 6 | `operator.token` has mode `0600` |
| 7 | `git diff --stat` names `src/auth.js` and the probe only |
| 8 | regression 19/0, belt 8/8, m_gate 9/9, shapes 6/6, corpus 0 held, guard digest `a4452705…` identical |
| 9 | the report prints the injection verbatim — what it wraps and the delay — and the trial table |

## 5. What this brief does not do

It does not touch the harness, the ports, the timeout, or any other temp path. If another fixed `.tmp` path is found while here, report it with the same probe and queue it; do not fix it in this session (R1).
