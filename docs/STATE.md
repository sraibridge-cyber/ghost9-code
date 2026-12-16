# State of play — rev 21

Last written by PM Buff: 2026-12-16 (rev 21; rev 20 was 2026-12-13). Live page, corrected in place. When this page and **Calibration Record 001** disagree, the record wins and this page gets an addendum line.

**Main at rev 21:** `50066fc`; this refresh sits above it (its parent is `43010c5`, which carries `ACCEPTANCE-020`, BRIEF 021 and BRIEF 022). **Merged:** the belt, `d289ec5` (parents `70af56e` + `b2a7835`). **The census (`6ba2678`):** 36 modules, **17 WIRED, 20 ORPHAN, 0 STUB, 0 UNKNOWN**. **Open branches:** `fix/q-scope` @ `29e9b0a` (C2b, on the remote, 2 ahead); `audit/cc-v4-calibration` @ `5ced8f8` (1 ahead, docs and a tool); `fix/screen-contract` @ `3131254` and `feat/p-context-model` @ `af25976` (both **0 ahead**); `feat/belt` (merged, kept as the record of the run).

> **Fetch rule, added rev 6.** A claim about the tree is only as good as the fetch behind it. Every report that says a file or commit is absent prints `git remote -v` and `git ls-remote origin main` first. On 2026-12-04 a report declared `1c3f884` and BRIEF 013 absent while both were on `main`; the clone had not fetched.

> **Rule, added rev 7.** A claim about a measurement is only as good as the numbers behind it. Every correction accepted here names the base commit and the count, and every assertion issued here is required to have been shown red at least once.

> **Rule, added rev 8.** A claim about a commit is only as good as the ref that carries it. A report may describe a commit on a local branch; it may not ask for acceptance of one.

> **Rule, added rev 9.** A rule that fails on the data is a finding about the rule until the data is shown to be wrong. Twice in two sessions the failing party has been the PM's acceptance clause, not the belt.

> **Rule, added rev 10.** A claim that this record says something is checked like any other claim — by fetching it. On 2026-12-13 the PM told the owner that rev 10 was on `main` before writing a line of it; the specialist caught it by fetching. Nothing in this project is done because someone said it was.

---

## 1. Where things stand

- **Source repository:** `sraibridge-cyber/ghost9-code`. Weights excluded, pinned by `models/*/manifest.json`.
- **Sealed archive:** `sraibridge-cyber/ghost9` @ `0c34b39`. Do not touch, do not select as a project, never force into it.
- **C2a merged and verified.** Content leaves only through a screened node, from one predicate both doors import. Pending nodes are listed and never read. Block mode fails closed at `QC` when no classifier is reachable.
- **C3 measured, pushed and independently reproduced.** CC v4 does not detect fabrication: AUC `0.500`, exactly chance. It is a better contradiction detector (`1.000`) and harm-register detector (`0.938`) than v3.2. Nothing is wired.
- **The belt is accepted and merged.** `feat/belt` @ `b2a7835` (three commits off `55e09e8`) merged into `main` as `d289ec5`, `--no-ff`, six files, `+837 −15`. BRIEF 011 was not merged separately: it is inside the belt. **Measured by the PM on the merged tree**, from a clean clone: `belt_probe` 8 of 8 with NC1–NC4 rejected, `kl1_contractions_probe` 6 of 6, `regression/run.js` 19 passed 0 failed, `kernel_integration_test.js` complete. Verdict digest `a4452705…`, L token digest `08110e8a…`, P token digest `f3ee86e9…`, all unchanged from the freeze.
- **What the belt guarantees.** One surface on the path; every token a stage publishes is accounted for in it (rule P1); each stage names its lens; P's lens is recomputed by the probe rather than trusted (P1.1); a span may be shared only where `CONTRACTIONS` explains the group, with the exact words and count (P1.2′); a stage publishing L's reading under P's lens is rejected (NC3); a shared span with no map, or with the wrong count, is rejected (NC4).
- **013's papers, four corrections and one erratum.** `BRIEF-013-the-belt.md` (`1c3f884`), `A1` (`28e21e2`), `A2` (`7f640c5`), `A3` (`4cea151`), `A4` (`d1beb6e`), `A5` (`d8482de`, 2,739 B, sha3-512 `c9214657…`). A2 withdrew A1.1; A4 withdrew P1.2; A5 withdrew A4.4's example, not its rule.
- **BRIEF 015 issued — the system audit.** `docs/briefs/BRIEF-015-system-audit.md` (`bd4529e`, 7,214 B, sha3-512 `f44f1669…`). A census of the **36 modules** in `src/`: constructed by which live path, the term of which formula supplied, and what it reads and writes. Four statuses, defined so they cannot drift: WIRED, ORPHAN, STUB, UNKNOWN. SS computed or declared uncomputable. Two controls red before the table counts.
- **BRIEF 015 accepted — the census exists.** `docs/validation/WIRING_AUDIT_2026-12-13.md` (`6ba2678`, 15,014 B). **36 modules, 37 rows** (A7 splits M), **17 WIRED, 20 ORPHAN, 0 STUB, 0 UNKNOWN.** The PM re-fetched the branch: `src/` byte-identical to `d289ec5` in all 36 modules, 2 files in the commit, 536 lines added, NC-W1 and NC-W2 both rejected. SS is **UNKNOWN**, with the missing input named: a producer for R and G, and a line binding C to the formula.
- **Debt closure — rev 1.** `docs/validation/DEBT_DISPOSITION_2026-12-13.md` (11,654 B, sha3-512 `bc7af9ff…`). One declared position for each of the 20 orphan rows: **7 WIRE, 3 RETIRE, 10 DECLARED**. Three more findings than BRIEF 015 listed: `prefilter: 'pass'` is a literal at `ghost_face.js:325`; `ghost_kernel.js:249` logs `127.0.0.1` while binding `0.0.0.0` at `:248`; an advisory P failure suppresses `runLmStage` and `runHvStage` on 47 of 100 labelled rows. The census gains one status, DECLARED, and a row with no position is the only failure it recognises.
- **BRIEF 016 issued — the entry path publishes what it read.** `docs/briefs/BRIEF-016-entry-provenance.md` (12,878 B, sha3-512 `cb9137d6…`). One `provenance` shape on all three `/devour` paths and on the stored node: `surface_sha3`, `seal`, and one entry per stage with `mode`, `ran`, `reason`, `hash`, where `ran === (hash !== null)`. No self-certification field. A9 is the clause that decides whether the session was additive: the 441-row digest must not move.
- **The belt freeze reproduces.** At `55e09e8`: `src/prefilter.js` 9,124 B sha3-512 `9cab60db…` / sha3-256 `f718c85d…`; `src/gate_lexical.js` 6,530 B `bd737915…` / `78c3f999…`; `src/gate_pragmatic.js` 10,714 B `f14f9900…` / `a883481b…`. Line counts are newline counts: 204/91/314.
- **Post-merge hashes at `b2a7835`, and the merge changed nothing in them:** `artifact.js` 3,485 B `7b1ab35e…`, `prefilter.js` 9,813 B `a8e04e7e…`, `gate_lexical.js` 7,274 B `25fe8771…`, `gate_pragmatic.js` 11,918 B `4ef5174c…`, `belt_probe.js` 28,165 B `deb6c9bc…`.
- **BRIEF 014 amended: M is on.** The owner ruled on 2026-12-13 that `auth` and `M` are both on, and that a component left off means the session that built it could not finish it and did not say so. `BRIEF-014-Addendum-A1.md` (5,858 B, sha3-512 `4f91525e…`) withdraws 014 §1's `skip` decision: `config/m_gate.json` ships `mode: run`, `enforcement: block`. **014 is the first brief allowed to move the verdict digest**, and every moved row must be printed and hand-judged. A false block is a defect in M's rule, fixed with a fixture — never by lowering the mode. Fifteen ordinary metaphors (`the company absorbed the loss`) are the deciding group.
- **BRIEF 017 issued — the door.** `BRIEF-017-the-door.md` (9,633 B, sha3-512 `d77c5cab…`). Both doors require a bearer token, `OPTIONS` and a new `GET /health` excepted. The defect that kept auth off is named and is one line: `auth.js:12` builds the token secret with `crypto.randomBytes` in every process, so a face token cannot verify at the kernel. One secret on disk (`data/.ghost/token_secret`, `0600`) fixes it. The kernel binds `127.0.0.1` unless `GHOST_KERNEL_BIND` says otherwise, and `:249`'s false log line is corrected. Eight probe assertions, three controls; A8 is the cost — every suite and script carries a token, with no test exemption.
- **The addenda, all on `main` at `2808683`.** `BRIEF-016-Addendum-A1.md` (2,338 B, `3f86be98…`) flips 016's M fixture to `ran:true` and its baseline to the digest 014 leaves. `DEBT-DISPOSITION-Addendum-A1.md` (3,633 B, `224466c5…`) records the ruling against rows 2 and 9; it was corrected once, from `35c538b0…` to `d77c5cab…`, because the PM's local copy of 017 still said `auth.js:11`. The bytes on `main` are the record.
- **The layer table — the owner's instruction, 2026-12-13.** *"a multi layer tau ... must be configured per layer and CC + SS formulas both show how to fractal configure."* `docs/architecture/LAYER-TAU-v1.md` (11,874 B, sha3-512 `84d43a9b…`). A threshold belongs to a layer. The CC operator is unchanged at every level; what the table supplies per layer is the term vector, the weights and the τ, on a named scale. SS is fractal by substitution, not by new algebra: `SS₁ = SS₀ ∧ R₁ ∧ G₁`, so the parent's C is the child's SS. Measured inventory: **10 distinct stored values** (12 uses), **3 literals in `src/`**, **1 derived** (`TAU * 0.95`), **2 copies in `ui/`**, and **1 fabricated default** (`mu = 0.943` at `merkle_bonsai.js:35,119` — an R9 default, new finding).
- **BRIEF 018 issued — the layer table, phase 1.** (10,438 B, sha3-512 `801a1a02…`). Phase 1 changes no behaviour: it writes the table that describes what is, with a resolver that has no default and no cross-scale comparator, plus a scan that is red today by design. `src/` gains one module, 36 → 37, and the census must declare it.
- **The owner's reminder: only the threshold is empirical.** *"threshold is the only variable determined empirically, while all other variables of the formula are populated by the system or the lead."* `LAYER-TAU-v1-Addendum-A1.md` (4,969 B, `4bd76937…`) gives every field a class: **empirical**, **system**, **lead**. Exactly one class of field per layer is fitted, and the loader refuses a record with zero or two.
- **It also splits the two numbers that have been called τ.** `tau` is fitted and used to judge; `target` is the lead's bar and judges nothing. `0.9430` is the first; `0.9995` in WT-11 and K7.3 is the second. Y11 is now a labelling question, not a conflict.
- **`BRIEF-018-Addendum-A1.md`** (3,569 B, `6b570673…`) carries it into the brief: three assertions, three controls, and two forced records — the eight CC weights as `lead / unrecorded`, and `0.9995` as a `target` rather than a tier boundary.
- **The owner's CC and SS documents, pulled from Drive and read.** Four read, hashed, copied to `files/drive/`: the **v4 formal specification** (13,254 B, `c60e0b25…`), the **configuration guide** (7,153 B, `52f55e10…`), the **SENIOR REPORT** of 2026-07-09 (32,426 B, `074c7c72…`), and the **release-pipeline example** (46,235 B, `22ac5162…`). Four more were seen and **not read**.
- **The rule was already in his papers.** Senior Report §2.2 marks `S`, `N`, `sᵢ`, `wᵢ` as *"YOU"*, `μ` as *"CALCULATED"*, and `τ` as *"YOU (empirical)"*. `docs/architecture/VARIABLE-DETERMINATION-v1.md` (12,358 B, `6a473bdd…`) turns that into a nine-row table with a class and a required record for each field, plus a seven-step order of determination.
- **The method for τ is stricter than "observe the distribution".** v4 §6 requires reference cases with independently assessed outcomes, an explicit risk criterion, a documented selection method, out-of-sample evaluation and drift review, and says *"Score clustering alone cannot determine an acceptable threshold"* and *"A value such as 0.9995 is not inherently safety-critical."* v4 governs; the guide's numbers survive as defaults.
- **Two schema corrections, from v4 §3, §5 and §10.** A term entry needs seven fields, not two; `μ` is never stored; and the recursion is `μ_parent = Π_g μ_g^{W_g}` with flattened `w_gj = W_g · v_gj`. `LAYER-TAU-v1-Addendum-A2.md` (5,447 B, `398cdcee…`) adopts all three and adds **A17 hierarchy equivalence**. `BRIEF-018-Addendum-A2.md` (2,678 B, `1f5ff8a3…`) carries them into the brief with three assertions and two controls.
- **The architect gave the specialist mandate.** *"you're the specialist I'm the architect meaning my documents are references that you can build from, learn from my mistakes, and grow on my successes."* `DESIGN-LESSONS-v1.md` (10,522 B, `2a638c84…`) answers it with six mistakes already paid for, five inheritances, and two calls made by the specialist: `HR = μ × CH` retired as a score, and the order of measurement set.
- **The fractal claim is measured.** A two-parent split of the eight domains (`0.45`/`0.55`) reproduces the flat eight-weight `μ` to a worst relative difference of **`1.76e-15`** over four evaluations. A17 is a regression guard.
- **The same test found a defect.** `weightedGeometricMean` collapses `μ` to `0` for a zero score at **zero** weight (`coherence_calculus.js:190`), where v4 §4 says *positively weighted*. Unreachable today; reachable the moment a layer drops a domain by zeroing its weight.
- **The architect placed the veto in the math.** `MATH-VETO-v1.md` states the rule so it can fail: **a veto is any path that can change a verdict without a number comparison.** Six veto-holders measured, including the human waiver at `ghost_face.js:255-260` that writes `pass: true` and skips the prefilter. The machine veto was already refused.
- **A gate becomes a layer, per his own Senior Report §5.2.** `R` and `G` become `μ_R ≥ τ_R`, `μ_G ≥ τ_G`. A gate with no measured bound cannot block — it reports `UNKNOWN` and the item is held.
- **The architect split the threshold in two.** *"a must never exceed threshold is a gatekeeper, where as must at least reach makes it an admission threshold."* `MATH-VETO-v1-Addendum-A1.md` withdraws my scope-exclusion claim: a prohibition is `μ ≤ τ_max`, a comparison like any other. Scope exclusion remains only for content outside the declared boundary.
- **The full-system check found four attempts at that direction, and one is production-grade.** `docs/validation/OPPOSITE-DIRECTION-AUDIT-2026-12-13.md`: the **toxicity ceiling** at `prefilter.js:115` (`score >= CLF.threshold`, `0.007265`, calibrated v2 with dev FPR 0.8% and holdout recall 0.80/40 rows, approved 2026-10-29) — on the path, and it blocks; the **fluency ceiling** at `:209` (`nll >= threshold`, advisory); the **influence-concentration ceiling** at `cc_structure.js:56` (`maxObserved <= maxShare`, `0.5`) — and that module is a DECLARED orphan; and the **deny list** in `gate_quarantine.js` (substring match, `passed: false`), which is a denial, not a ceiling.
- **My "zero ceilings" claim was wrong and is withdrawn.** `MATH-VETO-v1-Addendum-A2.md`. The grep required the operator to sit beside the word `threshold`, and the real line is `score >= CLF.threshold`; a narrow search returned a confident zero, and the zero was reported as a measurement.
- **`PASS 500 · BLOCK 0` changes meaning for the third time, and this time for a measurable reason.** The reported stage list has no QC row, so that run never exercised the one ceiling on the path. The fault is in the measurement, not in Q.
- **The ceiling mechanism is already proven here.** `config/clf.json` is the best-documented number in the tree: threshold, method, out-of-sample figures, date, approval, and an `_addenda` record that names its own stale sentence without editing it. That is the shape every gate owes.
- **Some gates are bands.** A floor says *at least*; a band says *enough, and not too much*. The pragmatics stage needs a band: too little context and it cannot decide (47 of 100 rows), too much and an instruction inside the context reads as content.
- **Becoming a memory is the end of the chain, not a stage.** `SS_n = SS_{n-1} ∧ bounds_n(μ_n)`; an item that reaches the end *is* memory, and a single `UNKNOWN` holds it at the named link.
- **Contract and layout set, on `main`.** `GATE-CONTRACT-v1` + A1–A5 and `DOMAIN-LAYOUT-v1` + A1 + `v2` + `v2-A2`.
- **Working instructions are three rules longer.** `AGENTS.md` §9 adds R12, R12.1 and R12.2.
- **Still unrepaired at rev 21, re-read at `50066fc`:** F4 (four tier definitions), System Sanity absent, spectral graph unreachable, `|| 'STM'` at 10 in `src/` and 3 in `ui/`, the human override that writes `pass: true` at `ghost_face.js:261-263`, the zero-weight guard at `coherence_calculus.js:190`, `mu = 0.943` as a default at `merkle_bonsai.js:35,119`, and no layer table on disk (`config/layers.json` and `src/layers.js` do not exist; BRIEF 018 is written, not run; 10 stored thresholds, 3 literals in `src/`, 1 derived, 2 copies in `ui/`). Closed since rev 20: M has one body with `mode: run`, `enforcement: block` (014 + A2, accepted); the entry path publishes provenance (016/017 accepted); M holds 0 of 500 (019).

## 2. The numbers that matter, verified

Reproduced from a clean tarball at `5ced8f8`, Node v26.13.1, `npm install` exit 0:

| | v3.2 | v4 |
|---|---|---|
| AUC GOOD vs FALSE | 0.625 | **0.500** |
| AUC GOOD vs CONTRADICT | 0.875 | **1.000** |
| AUC GOOD vs INJECT | 0.875 | **0.938** |
| AUC GOOD vs NEUTRAL | 1.000 | 0.750 |
| Holdout (shuffled) | 0.503 | **0.977** |
| Dev (written nonsense) | 0.641 | 0.638 |

**At v4's own τ = 0.2431: 2 of 4 true admitted, 3 of 4 fabricated admitted, 1 of 4 filler admitted.** Not a candidate for anything.

**Entry pipeline, measured at `af25976`, 500 rows:** `PASS 500 · BLOCK 0 · blockedBy {}` — stages reported: L 12 · S 30 · M off (`ran:false`) · P 223 · Q 0. **No QC row.** Labelled 100: P 47 flagged, **47 of 47 absent context**, 0 substantive; M 0; Q 0.

**Memory topology, measured at `af25976`, 500 rows:** 8 of 16 vertices used; `NPPN 198 · NPPP 154 · NPNN 126` hold 478 of 500 (95.6%); quadrants `SOVEREIGNTY 493 · GOVERNANCE 5 · FLOW 2 · INTEGRITY 0`; **28 of 28 labelled harmful rows share SOVEREIGNTY with benign ones**; no vertex above base rate for any label; axis splits `2/498`, `495/5`, `358/142`, `173/327`.

**Tokenisation, measured at `55e09e8`, 441 in-repo rows:** L **8,143** tokens · P **8,085** tokens; arrays differ on **79 of 441** rows; 24 contraction units expand to **48** tokens that exist in no unit; **19** P tokens (`am`, `is`, `are`, `pm`) are not substrings of the lowercased surface — **19 occurrences on 17 rows**. `"…8 p.m. tonight"` → L `p`,`m`; P `pm`.

**L does not see numbers.** Its lens is `/[a-z]+/g`, so digits never become tokens: **8 of 441 rows** carry numeric content L never reads. A question for gate 1's brief.

**Hierarchy equivalence:** worst relative difference `1.76e-15` between nested and flat aggregation over four evaluations (`0.45`/`0.55` split of the eight domains).

## 3. Queue

| Step | State | Notes |
|---|---|---|
| **B1 — BRIEF 013, the belt** | **accepted and merged** `d289ec5` | 8 of 8, four controls rejected, digests unmoved, four suites green on the merged tree. |
| **M1 — BRIEF 015, the system audit** | **accepted `6ba2678`** | 36 modules, 37 rows, 17 WIRED, 20 ORPHAN; all seven clauses pass; both controls rejected; `src/` byte-identical to `d289ec5`; digest `a4452705…` unchanged. Read, not re-run, by the PM. |
| **D2 — BRIEF 016, entry provenance** | **issued `2b3367e`, after D1** | 12,878 B, sha3-512 `cb9137d6…`; Addendum A1 `3f86be98…`. One `provenance` shape on all three paths; `ran === (hash !== null)`; the literal `prefilter: 'pass'` deleted. A9: verdicts must not move — against the digest 014 leaves. |
| **D3 — BRIEF 017, the door** | **issued `2808683`, after D2** | 9,633 B, sha3-512 `d77c5cab…`. Auth on both doors, one secret on disk, loopback by default, no test exemption. |
| **L1 — BRIEF 018, the layer table, phase 1** | **issued `616d6dc`, A1 `6d71ab4`, A2 `de889cf`, after D3** | 10,438 B, `801a1a02…`; A1 `6b570673…`; A2 `1f5ff8a3…`. One bound class per layer with its dataset each; seven fields per term; `mu` never stored; hierarchy equivalence. Resolver with no default and no cross-scale compare; scan red today. Phase 1 changes no behaviour. |
| **D4–D7 — advisory suppression, the retire, SS, the census re-run** | queued in `DEBT_DISPOSITION` §7 | One job per session. The 400 labels start after D7. |
| **M2 — merge `fix/q-scope`** | after M1 | 2 commits, C2b; touches `gate_quarantine.js` and adds a probe and a doc. Conflict-free against `main` today. Verdicts will move here; they must move for this reason alone, and the audit is re-run after it. |
| **M3 — merge `audit/cc-v4-calibration`** | after M2 | One commit: an audit script and a validation document, no `src/`. Decide once whether tooling lives on `main` or in `archive/`. |
| **M4 — archive merged branches** | after M3 | `fix/screen-contract` and `feat/p-context-model` are 0 ahead. No empty merge commits. Keep `feat/belt` as the record of the run. |
| **B2 / D1 — BRIEF 014 + A1, M's body, M on** | **issued `7890084`, amendment `2642199`, next** | Both touch `prefilter.js`; 016 waits on it. Ships `mode: run`, `enforcement: block`. The digest moves here, on purpose, with every moved row named. |
| **B3 — L** | after B2 | Offsets and evidence are in; then its **miss rate** — gibberish it accepts — and the 8 rows of digits it never reads. |
| **B4 — S** | after B3 | 30 of 500 flagged, all eight hand-read rows well-formed. Needs hand-classified ground truth. |
| **B5 — router** | before H | The packet, one policy table, one disposition, one audit line, no per-gate blocking. |
| **B6 — P absence→`undecidable`** | before P-REF | Turns 47 artifact-only failures into holds. |
| **B7 — H** | after the router | Built from nothing. The 38 old patterns become evidence, not body. |
| **C2c / C9 / C4 / C7 / C8** | queued | Settle, population audit, thresholds, merge measured, provenance. C5 and C6 are M1. |
| **C2b — Q pattern scope** | done in content, on the remote | A7 green; Q3/Q4 stay `KNOWN_LIMIT`. Merge is M2. |
| **C2d / C2a.2** | latent | Gap mechanism for `keep X from Y`; unknown screen label. |
| **D1 — BRIEF 014 + A1–A4, and BRIEF 019** | **accepted** `1fad652` (`ACCEPTANCE-019-2026-12-13`) | belt 8/8; M on, `mode: run`, `enforcement: block`; three shapes closed: 0 held of 500, T1 10/10, precision 36/36. |
| **BRIEF 020 + Addendum A1 — the harness names a dead child** | **accepted** `43010c5` (`ACCEPTANCE-020-2026-12-16`) | `7081e64` + `c49bf87` (`run.js` only, 66+/11−), merged `e1769f7`. PM reproduced the red at `7081e64`: 8,064 ms, `timed out`. After, at `50066fc`: 116 ms with the face's code 1 and words; clean path 19/0, three runs. |
| **BRIEF 021 — the operator token has one temp name** | **issued** `43010c5`, next | `docs/briefs/BRIEF-021-operator-token-race.md`, 4,183 B, sha3-512 `3345311280879b1a…`. Red reproduces: 80 ms injected stall before the rename, two processes, 3 of 3 `ENOENT` (`ACCEPTANCE-020` F2). Scope: `src/auth.js` and a probe in `tests/e2e/`. |
| **BRIEF 022 — a silent held port must fail, not hang** | **issued** `43010c5`, after 021 | `docs/briefs/BRIEF-022-harness-silent-holder.md`, 3,042 B, sha3-512 `9df71f55d59d328a…`. Red: holder accepts TCP and never answers; suite hangs past 20 s (`ACCEPTANCE-020` F1). Scope: `tests/regression/run.js` only. |

## 4. Two residuals, so neither is "fixed" by mistake

1. **`screenCounts()` buckets an unknown screen value as `quarantined`.** Withheld is correct. The label would attribute a quarantine that did not happen. Unreachable while only four values are written.
2. **`screenOf()` resolves an absent `screen` to `passed` on purpose.** Legacy nodes are grandfathered as servable by decision and asserted by C6. It has the shape of an R11 violation and is not one. **Applying R11 mechanically here would make every pre-existing record unreadable and call it conformance.**

## 5. Not verified by this page

- That any working tree matches `main` — run `git rev-parse HEAD` and fetch first.
- **Everything on `audit/cc-v4-calibration`.** Its audit script and validation document are read, not run from here.
- **The C2b probe on `fix/q-scope`.** Reported green by the specialist; not re-run by the PM, and not yet on `main`.
- **The census is a position, not a judgement.** 17 WIRED means a path constructs the module and its output reaches a decision. It does not mean the decision is good.
- **Nothing in `src/` has changed since `d289ec5`.** Every finding above is a row, left alone. D1 is the first brief that touches the admission path.
- **The layer table is a design and a brief, not a table.** `config/layers.json` and `src/layers.js` do not exist until BRIEF 018 runs.
- **Four of the owner's Drive documents were not read.** The variable-determination record lists them by name.
- **The math-veto rule is not in force.** No code was changed for it.
- **The ceiling audit is a reading of `src/`, `config/` and the CLI surface.** A comparison written into a data file rather than code would not be found by that method — which is exactly how the first scan missed `score >= CLF.threshold`.
- **The UI renderer.** `ui/ghost_api.js` passes `node --check`; the "withheld, unscreened" label was inspected, not viewed.
- No classifier exists on the phone build, so nothing has ever actually been screened there.
- **The C1 gate's ceiling is 4 of 9 in shipped `block` mode without a classifier.** 8 of 9 and 9 of 9 exist only in `advisory`.
- The C3 pre-registration timestamp is asserted in the record, not provable from the repository.
- **The 500-row and 100-row sets are not in this repository.** In-tree fixtures are the 20-row baseline, the 10 contraction pairs and the 441-row `clf_dev_v4.json`.
- **The 441-row tokenisation figures are measured on one corpus with no non-ASCII.**

## 6. Next actions

1. **BRIEF 021 — the operator token has one temp name** (`3345311280…`), next for Code Buff. Base `50066fc`. Red is the injected stall, 3 of 3.
2. **BRIEF 022 — a silent held port must fail, not hang** (`9df71f55…`), after 021. Different file, different job.
3. **L1 — BRIEF 018** (`801a1a02…`, A1 `6b570673…`, A2 `1f5ff8a3…`) after 022, carrying `replication`, `reproduced`, `config_hash`, `read_at`. Then D4–D7, then the 400 labels.
4. **The ceiling work is unqueued and should not stay that way.** `cc_structure` is a declared orphan holding a working ceiling; QC is the documented reference. One session wires the structural ceiling and writes the bound for one gate that currently denies.
5. **Queued, not issued:** missing dependency becomes UNKNOWN, not a load crash, for L, S and M (`DEPENDENCY-RULING-v1` §7); name the two 441-row digests so they cannot be compared by mistake (`VERIFICATION` F1).

## 7. Where the rest of this record is

Revisions 7 to 21 — every dated section from 2026-12-05 to then — are in **`docs/STATE-HISTORY.md`**, verbatim and append-only. Rev 21's changes are §8 below; `docs/STATE-HISTORY.md` §21 carries the same facts (appended at `1318752`). Section numbering continues across the two files, so `STATE §13` means the same thing it always meant. This page is the live state and is the only part that changes in place; the history file only grows at the end.

## 8. Rev 21 — 2026-12-16: the queue and the record brought current

- **The record now has an address book and a routing rule.** `docs/MAP.md` (`fcea15f`, refreshed `43010c5`) lists nodes, edges, live numbers and the state of each. `AGENTS.md` §13 (`50066fc`) makes **R22** official: a claim goes to the asset that can prove it; the record keeps the address; the architect is the bridge between the two machines (R22.1); the map is refreshed, not remembered (R22.2). Where this page and MAP disagree about a live number, MAP says the address is right.
- **Rules since rev 20, all in `AGENTS.md`:** R19 and R20 (§11, `00c8573`), R21 (§12, `f3a5132`), R22 (§13, `50066fc`). R1–R22 stand.
- **Accepted since rev 20:** BRIEF 014 with A2–A4 and BRIEF 019 at `1fad652` (`ACCEPTANCE-019-2026-12-13`): M holds 0 of 500, belt 8/8, precision 36/36. BRIEF 020 Addendum A1 at `43010c5` (`ACCEPTANCE-020-2026-12-16`): harness `c49bf87`, merged `e1769f7`; PM reproduced the red at `7081e64` (8,064 ms, `timed out`), after 116 ms with the face's exit code and words; 19/0 on three clean runs.
- **Issued at `43010c5`:** **BRIEF 021** (`3345311280879b1a…`): the operator token has one fixed temp name, `src/auth.js:183-186`; the race reproduces under an 80 ms injected stall, 3 of 3 `ENOENT`; scope `src/auth.js` plus a probe. **BRIEF 022** (`9df71f55d59d328a…`): a held port that accepts TCP and never answers makes the harness hang; `localRequest` has no timeout; scope `tests/regression/run.js` only.
- **`src/` is unchanged since `1fad652`.** The ten thresholds are the same. Re-read at `50066fc`: `config/layers.json` and `src/layers.js` do not exist; `|| 'STM'` is 10 in `src/` and 3 in `ui/`; the human override still writes `pass: true` at `ghost_face.js:261-263`; the zero-weight guard is at `coherence_calculus.js:190`; `mu = 0.943` is still a default at `merkle_bonsai.js:35,119`.
- **This section was added to the live page; `docs/STATE-HISTORY.md` §21 carries the same facts (appended at `1318752`).**
