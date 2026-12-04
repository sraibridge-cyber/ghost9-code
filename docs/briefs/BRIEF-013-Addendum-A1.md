# BRIEF 013 — Addendum A1: the assertion that cannot be written, and what replaces it

**Amends:** `BRIEF-013-the-belt` (commit `1c3f884`, 10,430 B, sha3 `c1dd063b…`). Append-only; the brief's bytes stand.
**Source:** Code Buff's verification pass on `55e09e8`, 2026-12-04. Three corrections accepted; one of them kills an acceptance criterion as written.
**Issued by:** Buff (PM) · 2026-12-04

## A1.1 — The assertion that must be replaced

BRIEF 013 §5 A3 required `artifact.stages.P.tokens === artifact.stages.L.tokens`. That is not implementable without moving verdicts, and the reason is decisive:

- L's tokeniser (`gate_lexical.js:72`) is `text.toLowerCase().match(/[a-z]+/g)` — it deletes apostrophes, so `"They're here."` → `["they","re","here"]`.
- P's tokeniser, after BRIEF 011, returns `["they","are","here"]`.
- Those two must differ. Making them the same array either undoes KL-1 or changes L's answers, and this brief may not move a verdict.

**Replacement — A3 becomes:**

> **One tokenisation per text, produced once.** The artifact carries the token array; P's `words` **are that array**. `gatePragmatic(text, context, art)` must report `tokenSource: 'artifact'` and its `details.tokens` must be `===` `art.stages.L.tokens` **when the artifact supplies them**.
>
> **L's own tokeniser is explicitly out of scope**, with the reason stated in the report: L asks a different question — *is every word a real word* — and its split deletes apostrophes to do it. The belt unifies the tokenisation that P consumes; it does not unify tokenisation globally, and the brief must not pretend otherwise.

This keeps the property the brief was written for — **one interpretation on the belt** — without buying it with a verdict.

## A1.2 — Corrected line references (base `55e09e8`)

| item | BRIEF 013 said | correct on `55e09e8` |
|---|---|---|
| `contextModel` return | `gate_pragmatic.js:272` | **`gate_pragmatic.js:290`** (the brief's 272 is correct on `af25976`; KL-1 added 20 lines) |
| `details.tokens` | `gate_pragmatic.js:276` | **`gate_pragmatic.js:294`** |
| what `prefilter` copies | — | `prefilter.js:68` copies `pass`, `reason`, `violations`, `contextModel` — `details` never escapes |

Either base is acceptable for the citation; the report names which base it used.

## A1.3 — Tokeniser inventory, corrected

BRIEF 013 said four tokenisers and named `gate_quarantine.js:58`. Correct inventory:

| file:line | what it is |
|---|---|
| `gate_lexical.js:72` | L's split — apostrophe-deleting, L's question |
| `gate_pragmatic.js:25` | P's split — contraction-expanding after 011 |
| `coherence_calculus.js:93` | CC's own split |
| `rip_generative_loop.js:117` | rip loop's own split |

`gate_quarantine.js:58` is `normalize()`, not a tokeniser, and `auth.js:163` is a word *count*. If the fourth tokeniser is to be **removed** rather than merely measured, the two that split raw text independently of L are `coherence_calculus.js:93` and `rip_generative_loop.js:117` — neither depends on L. That work is **out of scope for 013**; recorded here so the claim in the brief is not overstated.

## A1.4 — Acceptance pinned to fixtures that exist in the tree

BRIEF 013 §5 required "the 500-row funnel and the 100-row labelled set produce identical verdicts". **Neither set is in this repository**: there is no `work/` directory, and BRIEF 011's appendix cites `work/p_subgate_results.js` and `work/kl1_measure.js`, which are also absent. Those files live in the PM's working set, not in the tree.

Replaced by what ships and re-runs:

| fixture | rows | where | why it is enough |
|---|---|---|---|
| `BASELINE` | 20 (5 fail / 15 pass) | `tests/e2e/p_context_model_probe.js` | exercises P's verdict surface, including the failing rows |
| contraction pairs | 10 | `tests/e2e/kl1_contractions_probe.js` | exercises the tokeniser the belt now unifies |
| `clf_dev_v4.json` | 441 (261 benign + 180 harm) | `tests/data/` | a real corpus run at scale, in-tree |

**A5 becomes:** the 20-row baseline, the 10 pairs and a 441-row run produce identical verdicts before and after. The 500-row and 100-row figures are **reported as not in this repository**, never as reproduced.

## A1.5 — One more inherited failure, verified

`spectral_graph.js` is required by nothing: it appears in `src/` only as strings — `ghost_persistence.js:313` (service-worker asset path) and `:366` (the registry label). That is a second instance of the class the brief guards against: **a module that exists but is called by nothing.**

Added to §2's table: the belt creates no module that nothing requires, and the probe asserts `src/artifact.js` is required by `src/prefilter.js`.

## A1.6 — Recorded drift, not fixed here

- `screen.js:17` returns `'passed'` for an absent screen.
- `|| 'STM'` occurs at **10** sites in `src/`; `AGENTS.md` records 8.
- `docs/STATE.md` is rev 5, dated 2026-11-25, and names `main` as `9f62cc7`; `main` is `7fae9e4` as of this addendum's issue.

None is in 013's scope. The first two are R5 material; the third is the PM's record and is corrected in `STATE.md` rev 6.

## A1.7 — On the missing commits

`1c3f884` **does exist** on the remote: `docs/briefs/BRIEF-013-the-belt.md`, 10,430 B, parent `bbf9f965`, present in the `docs/briefs` listing at `main`. A clone that reports it missing has not fetched; the report should print `git remote -v` and `git ls-remote origin main` before concluding a file is absent. Our process rule stands either way — **a claim about the tree is only as good as the fetch behind it.**

---

*The corrections are Code Buff's, verified against the tree. The replacement assertion, the fixture table and the scope call are the PM's.*
