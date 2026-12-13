# BRIEF 015 — the system audit: what is on a live path

**Base:** `cb10495`, `main` after STATE rev 10. **Issued:** 2026-12-13.
**Model:** Freebuff 1.5. **Hours:** 2 estimated, unmetered first; record the actual.
**Read first:** `AGENTS.md`, `docs/STATE.md` rev 10, `GATE-CONTRACT-v1` + A1–A5.

**Scope in:** the **36 modules** in `src/`, the entry points that construct them, and `config/`.
**Scope out:** `archive/`, `models/` weights, `android/`, `services/clf`, and every repair. This brief measures position; it fixes nothing.

---

## 1 — Why this brief exists

R8 says present is not wired. This project has fooled itself that way twice: `src/spectral_graph.js` is 512 lines, battery-green, registry-listed as 197/197, and no live path constructs it; System Sanity is specified, quoted and never computed. Every item left on the queue — M's body, S's ground truth, the router, H, provenance — is priced in the belief that some set of components is live. Nobody has written down which set.

This brief writes it down. It is a census, not a test.

## 2 — The question, exactly

For each module, three answers:

1. **Where does it sit?** Which live code path constructs or requires it — `file:line`, or `NONE`.
2. **What does it contribute?** The term of which formula, at which position (R10). A component's silence on another subsystem's question is not a finding.
3. **What does it read, and what does it write?** Inputs and outputs, named. A component whose output reaches no decision is an orphan even if it is constructed.

## 3 — Entry points first

Before a single table row, name the **entry points**: the files a shipped surface actually executes. Justify each one line by line. A test suite is not a live path; `tests/` constructs for measurement, never for production. A registry is not a live path; a `require` in a battery is not construction.

The PM's reading, to be confirmed or corrected: `src/ghost_kernel.js`, `src/prefilter.js` (as the entry pipeline), `ui/ghost_api.js`, and any service under `services/` that is reachable. If this list is wrong, every status below it is wrong, so it comes first and it is argued, not assumed.

## 4 — The table

One row per module. Thirty-six rows. No row added for a file that does not exist, none dropped for being awkward.

| module | constructed by | term supplied | reads | writes | status |
|---|---|---|---|---|---|

**Statuses, defined here so they cannot drift:**

- **WIRED** — a live path constructs or requires it, and its output reaches a decision: a verdict, a score, a stored record, or a screen. Cite the constructor and the consumption.
- **ORPHAN** — no live path constructs it, or nothing it produces is consumed. Print the search and its empty result.
- **STUB** — constructed, but returns a constant, a default, or a value it did not compute.
- **UNKNOWN** — the tree cannot decide it. Write UNKNOWN and state what would decide it. A guess written as WIRED is the exact defect this project keeps finding.

## 5 — What is pre-registered (R6)

Measured by the PM at `d289ec5`, before this brief:

| prediction | value |
|---|---|
| modules in `src/`, top level, no subdirectories | **36** |
| `system_sanity` or `systemSanity` outside `archive/` | **0 hits** |
| `\|\| 'STM'` in `src/` | **10** |
| `\|\| 'STM'` in `ui/` | **3** |
| `src/spectral_graph.js` constructed by a production entry point | expected **none** |

The measured table replaces this one. Agreement is not evidence and disagreement is not an error: it is a finding, reported and not reconciled.

## 6 — System Sanity

`SS = C ∧ R ∧ G` is in the contract and is computed nowhere. This audit does one of two things, and says which:

- **computes it** — then C, R and G are each named with the file that produces them and the evidence that the value is real; or
- **declares it uncomputable**, naming the specific input that does not exist.

Quoting the formula is not computing it. If any of C, R, G is UNKNOWN, SS is UNKNOWN (R9): not true, not false, and not `0.9997`.

## 7 — Acceptance, pre-set

| # | clause | how it is measured |
|---|---|---|
| A1 | 36 rows, one per module in `src/` | row count equals the file count, names matched both ways |
| A2 | every WIRED row cites a constructor and a consumer | `file:line` for both, printed |
| A3 | every ORPHAN row prints its search and empty result | command shown, output shown |
| A4 | SS computed or declared uncomputable | inputs named in both cases; no numeric stand-in |
| A5 | the `\|\| 'STM'` counts match §5 or the difference is a finding | counted by directory |
| A6 | no `src/` file differs from `d289ec5`; verdict digest `a4452705…` unchanged on 441 rows | file hashes and the digest |
| A7 | M appears as **two rows**, the WordNet body and the live checks | two rows, separately judged |

A7 is there because M has two bodies today and one row would hide the split — the same shape as the `stages.M` mistake.

## 8 — Negative controls

Both **red before green**, with the row printed:

- **NC-W1** — a row claiming WIRED with no constructing `file:line` must be rejected by the audit's own validator.
- **NC-W2** — an ORPHAN row whose search is not printed must be rejected.

An audit with no failing case is a table someone typed.

## 9 — Artifacts allowed

- `audit/wiring_audit.js` — new, read-only, Node standard library only, no network, no dependencies, deterministic.
- `docs/validation/WIRING_AUDIT_2026-12-13.md` — the table, the entry-point argument, the counts, the two control outputs.

Nothing else. **No `src/` edit of any kind**, including a one-line one. A defect found here is queued as a row and left alone (R1).

## 10 — What this brief does not do

It does not judge whether a wired component is good, score anything, or repair what it finds. It does not touch thresholds. A component judged on another subsystem's question is out of scope (R10). The findings are the deliverable; the repairs are later briefs.

## 11 — Order of work

1. **Freeze:** base `cb10495`; sha3-256 of all 36 modules; the 441-row verdict digest.
2. **Entry points:** named and argued, before anything else.
3. **The table:** built by search, not by reading `README` or a registry.
4. **The validator**, then **NC-W1 and NC-W2 red**, printed.
5. **A1–A7** measured; counts stated with their scope.
6. **One commit**, message names `015`. Push. Report the counts and the digest.

## 12 — Definition of done

- A1–A7 filled with measured values, not with intentions.
- The two controls shown red.
- `git status --porcelain` lists only the two allowed files.
- `src/` byte-identical to `d289ec5`; the verdict digest unchanged.
- One commit; the report reproducible from the repository alone.

## 13 — Negative-result protocol

Unchanged from A3.6. If the audit cannot be completed, stop and write the stop sentence with the base sha and the step. **A row that cannot be decided is UNKNOWN, and UNKNOWN is a result** — it is not a reason to write a status that looks finished.

---

*Scope, acceptance and controls are the PM's. The table is the specialist's, and every ORPHAN claim in it is only as good as the search printed beside it.*
