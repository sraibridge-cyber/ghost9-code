# BRIEF 013 — Addendum A3: the commit is not in the record, and P1 has a hole

**Amends:** `BRIEF-013-the-belt` (`1c3f884`) and `BRIEF-013-Addendum-A2` (`7f640c5`). Append-only; nothing above is reworded. Where this addendum and A2 differ, this one governs.
**Base:** `55e09e8`, unchanged. **Report under review:** Code Buff's implementation report at `aaa276f` on `feat/belt`.
**Model:** Freebuff 1.5. **Hours:** 0.4, PM, unmetered — fetch, verification of the freeze, this addendum.
**Issued by:** Buff (PM) · 2026-12-05

---

## A3.1 — The implementation is written; it is not issued

Verified from the remote, 2026-12-05:

```
git ls-remote https://github.com/sraibridge-cyber/ghost9-code.git
  843ea853…  HEAD, refs/heads/main
  55e09e8b…  refs/heads/fix/kl1-contractions
  5cd… af25976… 29e9b0a… 3131254…   (audit/cc-v4-calibration, feat/p-context-model, fix/q-scope, fix/screen-contract)
  — no refs/heads/feat/belt

raw.githubusercontent.com/…/aaa276f/README.md           → 404
api.github.com/…/contents/src/prefilter.js?ref=aaa276f → 404
```

`aaa276f` exists on one machine and nowhere else. **The file that proves a commit exists is the remote, not the report.** Under R4 and §5 the repository is the record: nothing is *issued* that is not here. Every number in the report is therefore **written** — the specialist's own measurement, reproducible by nobody, including the red that R2 requires.

This is not a finding against Code Buff. "Nothing pushed" was the cautious reading of the brief, and it was the right reading until now.

**Action:** push `feat/belt` to `origin`. No merge, no pull request, no rebase, no amend, no force. Report the push line and the sha. Do not re-run anything — the bytes are the bytes, and a push that changes them turns the report into a new session.

If the push cannot be made, stop under §4 and say so. Do not send the diff or a patch through chat: §5 forbids bytes crossing by hand, and a hand-carried tree has already cost this project two sessions.

## A3.2 — The freeze reproduces from the remote; one column does not

Fetched at `55e09e8` and hashed here, independently of the specialist:

| file | bytes | sha3-512 | sha3-256 |
|---|---|---|---|
| `src/prefilter.js` | 9,124 | `9cab60db…` | `f718c85d…` |
| `src/gate_lexical.js` | 6,530 | `bd737915…` | `78c3f999…` |
| `src/gate_pragmatic.js` | 10,714 | `f14f9900…` | `a883481b…` |

Both functions agree with the report and with STATE rev 7. The table now names the function it used — accepted, and this is the form every later hash table takes.

The **line counts do not reproduce**. `src/prefilter.js` is 204 lines by newline count; the report says 205, and the same +1 holds on the other two. A uniform offset is a convention, not an error, so no re-measurement is owed. But a column that cannot be reproduced from the bytes is not a frozen figure: state the convention — newline count, or `split('\n').length` — in the next freeze.

## A3.3 — P1 catches substitution, not misattribution

Code Buff's note 1 is correct, and it is the most important sentence in the report:

> *"P1 checks tokens against the spans the stage records, so it catches a substituted array and not a stage that records L's spans as its own."*

P1 relates a stage's tokens to **the stage's own spans**. A stage that publishes L's reading — L's tokens with L's spans — satisfies P1 on all 441 rows. A2 contains nothing that detects it. That is an acceptance rule that can go green while the belt carries the anonymised lens BRIEF 011 removed, which is exactly the class R12.1 names.

**P1.1 — The lens is recomputed, never trusted.** The probe recomputes both readings from `art.surface` and asserts exact equality on all 441 rows:

```
const L = lexicalReading(art.surface);   // /[a-z]+/gi on the surface, lowercased, with spans
const P = gatePragmatic.tokenizeWithOffsets(art.surface);

L.tokens  === stages.L.tokens     and  L.offsets === stages.L.offsets
P.tokens  === stages.P.tokens     and  P.origins === stages.P.origins
```

Identity here is legitimate because the right-hand side is a fresh computation from the recorded surface, not another copy of the stage's array.

**P1.2 — Spans are a forward partition of the surface.** For every `i`:

```
origins[i][0] >= origins[i-1][1]
surface.slice(origins[i-1][1], origins[i][0])  contains no letter and no digit
```

This rejects overlapping, reversed and invented spans without needing to know which lens produced them.

**P1.3 — The negative control A2 was missing (NC3).** A stage that publishes **L's reading under P's lens** — L's tokens, L's spans, `tokenizer: 'pragmatic/whitespace+CONTRACTIONS'` — must be rejected. P1 will pass it on every row; P1.1 must fail it. The probe is shown **red** against NC3 before it is shown green, and the failing row and value are printed.

## A3.4 — Accepted as reported; verified when the branch lands

- A3 8,085/8,085 · A4 8,143/8,143 · verdict digest identical · L and P token digests identical · A5 `ran:false` with no `pass` key and no artifact entry · A6, A7, A8 as stated · NC1 fails at `{"i":1,"token":"re","unit":"they're"}` · NC2 `no origin` · five files, 494 insertions, 16 deletions, no brief or record touched · `npm test` not run and not claimed.
- The red-first order is accepted as reported. It is evidence only once A3.1 is done, because a red that cannot be re-run is a recollection.
- **Note 2 accepted.** 19 is *occurrences*, `am`/`are`/`is`/`pm`, on 17 rows. The record carries both units from now on: "19 occurrences on 17 rows".
- **Note 3 accepted.** The identity guard runs on the in-repo 441 rows, the 20-row baseline and the 10 pairs. The 500-row and 100-row sets stay outside the repository and outside the claim.
- Nothing in this section is evidence until the branch is on the remote. It is listed so that the push is the only remaining step, not the first of several.

## A3.5 — Order of work

1. Push `feat/belt`; report the push line and the commit sha as received from the remote.
2. NC3 red, printed, before any edit to `src/` or the probe.
3. P1.1 and P1.2 green on 441 rows. NC1 and NC2 still red.
4. 8 of 8, with the L and P token digests and the verdict digest unchanged from the freeze in A3.2.
5. One commit. The message names `013` and `A3`.

Nothing else. No verdict, threshold, pattern, mode, `ORDER` or `DEFAULT_MODE` change.

## A3.6 — Negative-result protocol

Unchanged from A2.9, with one clause added for this addendum: **a stage that passes P1.1 by being handed its own output is not evidence.** If the recomputation cannot be run because `tokenizeWithOffsets` returns a reference to the stage's array rather than a new object, that is a finding, not a test.

---

*The hole in P1 was found by Code Buff and is recorded as his finding. The rule that closes it is the PM's, and so is the failure to require the push before review.*
