# BRIEF 017 — the door: auth is on, both doors

**Repo:** `sraibridge-cyber/ghost9-code` · **Branch:** `feat/auth-door`
**Base:** the tip of `main` after BRIEF 016 is accepted (record the sha in the freeze).
**Model:** Freebuff 1.5. **Hours:** 1 session, 2 hours estimated, unmetered first.
**Issued by:** Buff (PM), 2026-12-13. **Implements:** `DEBT_DISPOSITION_2026-12-13.md` step D3, rows 2 and finding 7; the owner's ruling that auth is on.

> Do not start until BRIEF 016 is accepted. Both touch `ghost_face.js`.

---

## 0 — What is measured today, at `6ba2678`

`src/auth.js` is complete and has **0 callers**. It offers `scramPhase1`, `scramPhase2`, `generateEphemeralToken`, `verifyEphemeralToken`, `requireAuth(req)`, `createUser` and `validateText`. Nothing imports it.

| what | where | today |
|---|---|---|
| the face door | `ghost_face.js:597` | listens `127.0.0.1`, **no credential checked** |
| the kernel door | `ghost_kernel.js:248` | listens **`0.0.0.0`**, **no credential checked** |
| the kernel's log line | `ghost_kernel.js:249` | says `127.0.0.1` while the bind is every interface — a false claim about the door |
| CORS | both doors | `Access-Control-Allow-Headers: Content-Type` — `Authorization` is not allowed |
| the token secret | `auth.js:12` | `process.env.GHOST_TOKEN_SECRET \|\| crypto.randomBytes(32)` — **a new secret in every process** |

That last line is why auth was never switched on, and it is worth stating plainly: **a token issued by the face cannot be verified by the kernel, because the two processes hold different random secrets.** It is not a mystery and it is not a policy question. It is one line that needs a file behind it.

## 1 — The decision

**Both doors require a bearer token. No token, no answer.** The only exception is `OPTIONS` (the browser's pre-flight carries no credential). `GET /health` is exempt too, and it is **new in this brief** — neither door has it today. Its body is `{ok, n}` and nothing else, because the UI needs a way to tell online from offline without being handed content.

**One secret, on disk, shared by both processes.** `data/.ghost/token_secret`, 32 random bytes, hex, mode `0600`, created on first use. `GHOST_TOKEN_SECRET` overrides it, as it does today. This is the same pattern `at_rest.js` already uses for its key, and it has the same limit, recorded as TECH_DEBT `AB`: it protects the data directory from other accounts, not from a compromised account.

**A token to start with.** `createUser` needs a password and there is no prompt, so the first token is an operator token: on boot, if `data/.ghost/auth.json` has no users, write `generateEphemeralToken('operator')` to `data/.ghost/operator.token`, mode `0600`. **Never log it and never print it in a response** — the kernel serves `GET /logs` over HTTP, so a secret in a log is a secret published.

**Loopback stays the default.** The kernel binds `127.0.0.1` unless `GHOST_KERNEL_BIND` names another address. Exposing it becomes a stated act, with a credential in front of it, instead of a default nobody chose.

## 2 — Scope

**In:**

| path | change |
|---|---|
| `src/auth.js` | the secret comes from the file when the env var is absent; `verifyEphemeralToken` compares with `crypto.timingSafeEqual`; one exported `ensureSecret()` and `operatorToken()` |
| `src/ghost_face.js` | every route except `OPTIONS` and `GET /health` calls `requireAuth`; a failure returns 401 `{error:'unauthorized'}`; CORS allows `Authorization` |
| `src/ghost_kernel.js` | the same check; the bind comes from `GHOST_KERNEL_BIND`, default `127.0.0.1`; the log line prints the address actually bound; the internal face call at `:27` carries the token |
| `ui/ghost_api.js` | reads `localStorage.gh_token`; sends `Authorization: Bearer`; on 401 clears it, sets `online:false` and exposes `GHOST.setToken(t)` |
| `scripts/*`, `tests/*` | read the token file; no test embeds a token |
| `data/.gitignore` | `operator.token` and `token_secret` ignored |
| `tests/e2e/auth_door_probe.js` | **new**, red first |

**Out — do not do these:**

- No TLS, no certificate, no reverse proxy. Loopback is the transport.
- No user admin UI, no password change path, no session revocation beyond the 3600-second TTL that already exists.
- No change to `screen.js`, `prefilter.js`, `taotie.js`, any gate, any threshold, or the shape of any existing response body.
- Do not put the token in a query string. Do not accept it in a cookie.
- Do not weaken `GET /health` beyond `{ok:true, n:<count>}` — no content, no ids.
- Do not run `npm test`; name the suites actually run.

## 3 — Failing test first

`tests/e2e/auth_door_probe.js`, Node stdlib only, scratch state and scratch `.ghost` directory, loopback only, no dependency. Run at the base commit and paste the red before the first edit.

Eight assertions:

1. **No token, no answer.** `POST /devour` with no `Authorization` returns **401** and no `admitted` field.
2. **Bad token, no answer.** A well-formed token with a broken signature returns **401**.
3. **Good token, answer.** The operator token returns the same body it returns today (`admitted`, `layer`, `provenance` from 016).
4. **One secret across two doors.** A token obtained from the face verifies at the kernel, and the reverse. This is the assertion that would have caught the defect in `auth.js:12`.
5. **A restart does not invalidate a token.** Issue a token, restart the process with the secret file still present, present the token: **200**. Then delete the secret file and restart: the old token is rejected and a new one is written.
6. **Nothing leaks.** The token string appears in no response body from any route, including `GET /logs` and the 401 body, and in no line of `data/.ghost/*.log`.
7. **The bind is stated.** The startup log names the address actually bound; with `GHOST_KERNEL_BIND=0.0.0.0` it says `0.0.0.0`, and with no env it says `127.0.0.1`.
8. **CORS.** A pre-flight `OPTIONS` returns 204 without a token, and `Access-Control-Allow-Headers` includes `Authorization`.

**Negative controls, red before green:**

- **NC-A1 — the two-secret defect.** Two `auth` instances with different secrets: a token from one must fail at the other. Then, with the shared file, it must pass. The probe must be able to show both.
- **NC-A2 — the open door.** A copy of the probe with the `requireAuth` call removed must fail assertions 1 and 2. If it passes, the test does not test the door.
- **NC-A3 — the leaked secret.** A response body that contains the token must be caught by assertion 6's scan; feed it a body that does and confirm the scan fails it.

## 4 — Pre-registered

Measured by the PM at `6ba2678`, before this brief:

| prediction | value |
|---|---|
| callers of `src/auth.js` outside itself | **0** |
| doors that check a credential | **0 of 2** |
| kernel bind | `0.0.0.0` |
| kernel startup log naming that bind | says `127.0.0.1` |
| `Access-Control-Allow-Headers` allowing `Authorization` | **0 of 2** |

## 5 — Acceptance, pre-set

| # | clause | how it is measured |
|---|---|---|
| A1 | 401 on both doors with no token and with a bad token | probe §3.1, §3.2 |
| A2 | 200 on both doors with the operator token | probe §3.3 |
| A3 | a face token verifies at the kernel and the reverse | probe §3.4 and NC-A1 |
| A4 | tokens survive a restart and die with the secret file | probe §3.5 |
| A5 | no token in any response body or log file | probe §3.6 and NC-A3 |
| A6 | the bind is `127.0.0.1` by default, the log states it, and exposure is `GHOST_KERNEL_BIND` | probe §3.7 |
| A7 | `OPTIONS` is credential-free and `Authorization` is allowed | probe §3.8 |
| A8 | every existing suite passes with a token supplied: `regression/run.js`, `belt_probe`, `provenance_probe` from 016, `kernel_integration_test` | counts, before and after |
| A9 | no verdict moves: the 441-row digest is the value 016 left | digest |
| A10 | `git diff --stat` limited to the files in §2 | diff stat, printed |
| A11 | the secret file is `0600` and git-ignored | `stat -c %a`, `git check-ignore` |

A8 is the clause that will cost the time: every test and script that speaks to a door must now carry a token. That is the work. It is not optional, and it must not be solved by exempting the tests.

## 6 — Stop condition

If a suite cannot be given a token without editing an assertion about a verdict, **stop** and report:

> *"BRIEF 017 stopped at <step>. The doors are not yet closed; no test was exempted and no verdict was edited. The tree is at <sha>."*

Do not reach green by adding `tests/` to the exemption list, and do not reach it by disabling the check when `NODE_ENV` says test. A door with a test-only key is a door with a key under the mat.

## 7 — Report back

1. The eight probe lines, red then green, and the three control lines.
2. One 401 body and one 200 body, side by side, on each door.
3. The startup log lines for both binds.
4. The suites' before/after counts, and the 441-row digest before and after.
5. `git diff --stat`, `node --check` on each changed file, sha3-512 of each.
6. One paragraph: what an attacker on the same network can no longer do, and what they still can.

## 8 — Sovereignty check

No dependency. No network. No cloud identity. The secret is a file on the device, the token is an HMAC under SHA3-512, and the check runs in the same process as the door. `crypto.timingSafeEqual` is stdlib. ✅

---

*The ruling is the owner's. The secret's home, the bootstrap token, the bind default and the burden on the suites are the specialist's. A door that is closed only in one process is not closed.*
