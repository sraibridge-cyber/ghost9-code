# BRIEF 013 — Addendum A4: P1.2 is withdrawn; a shared span is evidence, not an exception

**Amends:** `BRIEF-013-the-belt` (`1c3f884`), `BRIEF-013-Addendum-A2` (`7f640c5`), `BRIEF-013-Addendum-A3` (`4cea151`). Append-only; nothing above is reworded.
**Base:** `55e09e8`. **Branch under review:** `feat/belt` @ `1ee7154`, verified on the remote.
**Naming:** from this addendum on, an addendum clause is written `A4.1`; a bare `A3`, `A4` or `A5` always means the brief's clause.
**Model:** Freebuff 1.5. **Hours:** 0.5, PM, unmetered — clone, run, this addendum.
**Issued by:** Buff (PM) · 2026-12-13

---

## A4.1 — P1.2 is withdrawn. It contradicted A2.3, and the fault is mine

P1.2 required spans to be a **forward partition**: `origins[i][0] >= origins[i-1][1]`, with no letter or digit between them. A2.3 gives both tokens of an expansion **the unit's span**, so `they` and `are` both carry `[0,6)`. The two clauses cannot both hold. The rule failed **24 times on 22 rows** — exactly the 24 contraction units — and the failure belongs to the rule, not to the belt.

Code Buff stopped, printed the rows, and refused to relax the clause into a differently-worded rule that would have passed. That is the behaviour A3.6 and R12 require, and it is the second time in two sessions that a stop with a measurement has saved a brief.

P1.2 is deleted in full. This is not an amendment of wording.

## A4.2 — The replacement: P1.2′ (span groups)

Group the published tokens into **maximal runs of identical `origins`** — call each run a group. For every group `g` with `k` tokens and span `[s,e)`:

- `k === 1`: no rule beyond P1.
- `k > 1`: let `u = surface.slice(s, e).toLowerCase().replace(/[.,;:!?]/g, "")`. Then `CONTRACTIONS[u]` must exist, `g.tokens` must equal `CONTRACTIONS[u]` element for element, and `k` must equal its length.

Between consecutive groups: `next.s >= prev.e`, and `surface.slice(prev.e, next.s)` contains no letter and no digit.

Measured expectation on 441 rows: **24 multi-token groups on 22 rows**, each fully explained by `CONTRACTIONS`; **0** gaps containing a letter or a digit; and every single-token group still passing P1.

Why this is not a loosening: a shared span stops being a loophole and becomes a **claim the probe can falsify**. Sharing is permitted only where a unit legitimately yields several words, only with the exact words in the exact order, and only with the exact count. `he`/`is` sharing `he's` passes; `he`/`is`/`are` sharing it does not; `the`/`city` sharing one span never does.

## A4.3 — The alternative is rejected, and for a reason in the data

Giving each expansion token its own sub-span is impossible. In `they're`, `they` is `[0,4)` and the remaining `re` does not spell `are`; **19 P occurrences have no span of their own at all** (`am`, `is`, `are`, `pm`). Requiring distinct spans would force the belt to record spans that do not exist. The rule that forbids sharing was the wrong rule.

## A4.4 — NC4: sharing is not a blanket permission

A fourth negative control is mandatory. A stage that gives two tokens of a **non-contraction** unit the same span — `the` and `city` both `[99,107]`, `tokenizer: 'pragmatic/whitespace+CONTRACTIONS'` — must be rejected by P1.2′. Show it **red** before anything is green, and print the row, the group and the reason.

NC1, NC2 and NC3 stand as they are.

## A4.5 — P1.2′ is weaker than P1.1 for P, and stays anyway

For P, P1.1's recomputation already implies P1.2′. P1.2′ exists for the stages that will publish tokens without a probe-side recomputation — M, H, and the router's re-read. It is the only structural check that survives a lens the probe cannot reproduce, and deleting it because P1.1 covers P today would remove exactly the check that will be needed next month.

## A4.6 — L is exempt, and the exemption is a finding for gate 1

P1.2′ names `origins`, which is P's field. It does not apply to L's `offsets`, and it must not: L's lens is `/[a-z]+/g`, which skips digits, so **8 rows have a digit between adjacent L spans**.

The belt is not at fault. The record now says plainly what follows: **numeric content in 8 of 441 rows is invisible to L.** Gate 1's brief must answer it — either L's lens names digits, or L's record states that it does not judge numbers. Do not fix it inside 013.

## A4.7 — Reproduced by the PM, independently of the report

Cloned `feat/belt` at `1ee7154` and ran `node tests/e2e/belt_probe.js` with `wink-pos-tagger` and `wordnet-db` installed:

```
probe: 7 of 8
FAIL  A3   P1 8085/8085 tokens; P1.1 441/441 rows (8085 P tokens recomputed); P1.2 24 violations on 22 rows
           {"i":1,"prev":[0,3],"cur":[0,3],"reason":"not forward"} in "I'm furious at the airline, …"
REJECTED  NC1  {"i":1,"token":"re","unit":"they're","reason":"unaccounted"}
REJECTED  NC2  {"i":0,"token":"they","reason":"no origin"}
REJECTED  NC3  P1 accepted 441/441; P1.1 rejected 441/441; row 0 published [99,107] vs recomputed [99,108]
guard verdicts identical (a4452705…); token digests identical (L 08110e8a…, P f3ee86e9…)
```

Also reproduced: probe `tests/e2e/belt_probe.js` **24,499 B, 419 newlines, sha3-512 `f8ae105f…0fc424`**; branch `1ee7154`, two commits, tree clean; A5 reads `{"mode":"off","ran":false,"reason":"m_stage_off"}` with no `pass` key and no artifact entry. **The line-count convention is settled**: newline count, 204/91/314 for the three modules, stated in the table from now on.

Two commits pushed, both on the remote, no merge and no force. A3.1 is satisfied.

## A4.8 — Order of work

1. Implement P1.2′ in the probe. NC4 shown red **first**, with its row printed.
2. 8 of 8. Verdict digest and both token digests unchanged from the freeze.
3. One commit, message names `013` and `A4`. Push. Report `probe: 8 of 8`.

No `src/` change is expected. If P1.2′ cannot pass without one, that is a finding to report, not a licence to edit the lens.

## A4.9 — Negative-result protocol

Unchanged from A3.6. A rule that fails on the data is a finding about the rule until the data is shown to be wrong. Twice now it has been the rule.

---

*The contradiction was found and stopped by Code Buff. The rule that replaces it is the PM's, and so is the error it replaces.*
