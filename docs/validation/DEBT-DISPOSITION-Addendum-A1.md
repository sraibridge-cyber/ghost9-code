# Debt closure — Addendum A1: the owner's ruling, 2026-12-13

**Amends:** `DEBT_DISPOSITION_2026-12-13.md` §3 rows 2 and 9, and §7 steps D1 and D3. Nothing above this file is withdrawn. Issued by Buff (PM), 2026-12-13.

Kyle ruled on the two routes that were still open: **auth is on, and M is on.** His words: *"if they aren't it means the AI team member I had working on it couldn't figure it out and got lazy instead of admitting their mistake."*

The count does not change: rows 2 and 9 were already routed WIRE. What changes is what "on" means, and the reason it was not on.

## A1.1 — Row 2, auth: on both doors

`BRIEF-017-the-door.md`, issued 2026-12-13, sha3-512 `d77c5cab…`.

The defect that kept the door open is named and it is small: `auth.js:12` builds the token secret from `crypto.randomBytes(32)` in every process, so a token issued by the face cannot be verified at the kernel. The module was complete and unusable at the same time, and the response was to leave it unconstructed. That is the failure the owner named. One secret on disk fixes it.

- Both doors check a bearer token on every route. `OPTIONS` and a new `GET /health` are the exceptions.
- The secret is `data/.ghost/token_secret`, 32 bytes, mode `0600`, shared by both processes. `GHOST_TOKEN_SECRET` still overrides it.
- The first token is an operator token written to `data/.ghost/operator.token`, `0600`, never logged. The kernel serves `GET /logs`, so a logged secret is a published secret.
- The kernel binds `127.0.0.1` unless `GHOST_KERNEL_BIND` says otherwise, and `ghost_kernel.js:249` stops claiming loopback while binding every interface.
- The cost is stated in A8: every suite and script that speaks to a door carries a token. No test exemption, no test-only key.

Route stays WIRE. Step stays D3. The step now happens after D2, not after D1.

## A1.2 — Row 9, M: on

`BRIEF-014-Addendum-A1.md`, issued 2026-12-13, sha3-512 `4f91525e…`.

`config/m_gate.json` ships `mode: run`, `enforcement: block`. BRIEF 014 §1's `skip` decision and §2's "do not enable M" are withdrawn.

M was off because its lists were removed and the replacement body was never finished. A gate that is off cannot be wrong and cannot be right. It is now on, with the burden placed on the body where it belongs:

- Every row M flags is printed with its text, its rule and a hand verdict.
- A false block is fixed in `src/gate_semantic.js` with a fixture, never by lowering the mode.
- Fifteen ordinary metaphors are the deciding group: *the company absorbed the loss*, *the market drank up the news*, *the engine died*. If M cannot pass them, the report says so with the numbers and M stays wrong on the record.
- **M is the first brief allowed to move the verdict digest.** Every moved row is named.

Route stays WIRE. Step stays D1, and it runs first.

## A1.3 — What this does to the rest of the queue

- **`BRIEF-016` Addendum A1** (sha3-512 `3f86be98…`) corrects 016's M fixture — `ran:true`, held with `disposition: gate_M` — and its baseline digest: 016 compares against the value 014 leaves, not `a4452705…`. 016 must still not move it.
- **D4 is unchanged and matters more.** With M on, a held row never reaches LM or HV. D4's correction applies to the stages after a gate that *passed*, not to a hold.
- **D5, D6, D7 are unchanged.**
- **The 400 labels still start after D7.** They now start on a path where the two components the owner asked for are actually running, which was the point.

---

*The ruling is the owner's. The secret's home, the bootstrap token, the metaphor set and the burden on M's body are the specialist's.*
