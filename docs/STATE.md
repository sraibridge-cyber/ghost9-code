# State of play — rev 19

Last written by PM Buff: 2026-12-13. Live page, corrected in place. When this page and **Calibration Record 001** disagree, the record wins and this page gets an addendum line.

**Main:** this commit; parent `2285f9b`. **Merged:** the belt, `d289ec5` (parents `70af56e` + `b2a7835`). **The census (`6ba2678`):** 36 modules, **17 WIRED, 20 ORPHAN, 0 STUB, 0 UNKNOWN**. **Open branches:** `fix/q-scope` @ `29e9b0a` (C2b, on the remote, 2 ahead); `audit/cc-v4-calibration` @ `5ced8f8` (1 ahead, docs and a tool); `fix/screen-contract` @ `3131254` and `feat/p-context-model` @ `af25976` (both **0 ahead**); `feat/belt` (merged, kept as the record of the run).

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
- **The owner's reminder, same day: only the threshold is empirical.** *"threshold is the only variable determined empirically, while all other variables of the formula are populated by the system or the lead."* `docs/architecture/LAYER-TAU-v1-Addendum-A1.md` (4,969 B, sha3-512 `4bd76937…`) gives every field a class: **empirical** (the operating `tau`, and nothing else), **system** (every term, with its producer and population rule), **lead** (every weight, every floor, every target, with a date and a rationale and no dataset). **Exactly one field per layer may be fitted**, and the loader refuses a record with zero or two.
- **It also splits the two numbers that have been called τ.** `tau` is fitted and used to judge; `target` is the lead's bar and judges nothing. `0.9430` is the first; `0.9995` in WT-11 and K7.3 is the second. Y11 is now a labelling question, not a conflict: the code keeps the fitted value, the papers keep the target, and neither is compared to the other.
- **What it makes legible about v4:** its τ was fitted, as it should be, and the term vector under it has no signal (AUC 0.500). A threshold cannot rescue a term vector. One finding replaces three arguments.
- **`BRIEF-018-Addendum-A1.md`** (3,569 B, sha3-512 `6b570673…`) carries it into the brief: three assertions, three controls (a fitted weight, a dataset-less `tau`, a target used as a boundary), and two forced records — the eight CC weights as `lead / unrecorded`, and `0.9995` as a `target` rather than a tier boundary.
- **The owner's CC and SS documents, pulled from Drive and read.** *"pull the CC and SS documents from my drive to fully understand how to determine the proper variables to populate the formulas."* Four read, hashed, copied to `files/drive/`: the **v4 formal specification** (13,254 B, `c60e0b25…`), the **configuration guide** (7,153 B, `52f55e10…`), the **SENIOR REPORT** of 2026-07-09 (32,426 B, `074c7c72…`), and the **release-pipeline example** (46,235 B, `22ac5162…`). Four more were seen and **not read**, and the document says so rather than citing them.
- **The rule was already in his papers.** Senior Report §2.2 marks `S`, `N`, `sᵢ`, `wᵢ` as *"YOU"*, `μ` as *"CALCULATED"*, and `τ` as *"YOU (empirical)"*; §2.5 and the guide's Step 5 both say τ comes from the μ distribution. `docs/architecture/VARIABLE-DETERMINATION-v1.md` (12,358 B, `6a473bdd…`) turns that into a nine-row table with a class and a required record for each field, plus a seven-step order of determination.
- **The method for τ is stricter than "observe the distribution".** v4 §6 requires reference cases with independently assessed outcomes, an explicit risk criterion, a documented selection method, out-of-sample evaluation and drift review, and says *"Score clustering alone cannot determine an acceptable threshold"* and *"A value such as 0.9995 is not inherently safety-critical."* The guide's 0.9995 / 0.85 survive as **defaults**; v4 governs, being later and stricter.
- **The fractal claim has an equation, not just a habit.** v4 §10: `μ_parent = Π_g μ_g^{W_g}` with flattened `w_gj = W_g · v_gj`, and v4 §15.7 makes nested-and-flat equality a conformance property. `LAYER-TAU-v1-Addendum-A2.md` (5,447 B, `398cdcee…`) adopts it and adds **A17 hierarchy equivalence** as the one test that can be run on the code we already have.
- **Two schema corrections, from v4 §3 and §5.** A term entry needs seven fields (`inputs`, `transformation`, `direction`, `edges`, `saturation`, `missing`, `producer`), not two; and `μ` is never stored — it is calculated and never read back. `mu = 0.943` at `merkle_bonsai.js:35,119` is now refused by a brief rather than only named in a report.
- **`BRIEF-018-Addendum-A2.md`** (2,678 B, `1f5ff8a3…`) carries the three assertions (A15, A16, A17) and two controls (a six-field term, a stored aggregate) into the brief. Phase 1 still changes no behaviour.
- **The architect gave the specialist mandate.** *"you're the specialist I'm the architect meaning my documents are references that you can build from, learn from my mistakes, and grow on my successes."* `docs/architecture/DESIGN-LESSONS-v1.md` (10,522 B, `2a638c84…`) answers it with six mistakes he has already paid for, five inheritances worth growing, and **two calls made by the specialist instead of handed back**: `HR = μ × CH` is retired as a computed score (it is `μ` or `0`, and it cannot show the drift it was chosen for), and the order of measurement is set — entry layer first, every unbuilt layer `UNKNOWN`.
- **The fractal claim is now measured, not asserted.** On the code as it stands, a two-parent split of the eight domains (weights `0.45`/`0.55`) reproduces the flat eight-weight `μ` to a worst relative difference of **`1.76e-15`** over four evaluations. A17 is a regression guard.
- **The same test found a new defect.** `weightedGeometricMean` collapses `μ` to `0` for a zero score at **zero** weight (`coherence_calculus.js:190`), where v4 §4 says *positively weighted*. Unreachable today — all eight weights are positive — and reachable the moment a layer drops a domain by zeroing its weight. Recorded, not fixed.
- **The architect placed the veto in the math.** *"I honestly don't like human or machine having veto in our kernel I think the only veto power should reside in the math, which requires the math to be honestly and truthfully configured"* `docs/architecture/MATH-VETO-v1.md` states the rule so it can fail: **a veto is any path that can change a verdict without a number comparison.** A human override that lets something through is a veto too — a waiver, the same defect with the opposite sign.
- **Six veto-holders measured in `src/`, and one of them is ours, not the model's.** The human waiver at `ghost_face.js:255-260` builds `{ pass: true }` and skips the prefilter, with the comment *"after a human decision"*. The machine veto was already refused: M2 throws unless it is `advisory` (`prefilter.js:142`). The tree had never refused the human one, and that path is the oldest veto we own.
- **A gate becomes a layer, per his own Senior Report §5.2** (*"Each Gate: N = 2-4, τ = custom"*). `R` and `G` stop returning booleans and become `μ_R ≥ τ_R`, `μ_G ≥ τ_G`. Consequently **a gate that has not been configured does not get a veto** — it reports `UNKNOWN` and the item is held. That is a visible cost in the hold queue, and it is the honest one.
- **The architect split the threshold in two, and the tree has only one of them.** *"a must never exceed threshold is a gatekeeper, where as must at least reach makes it an admission threshold."* `docs/architecture/MATH-VETO-v1-Addendum-A1.md` withdraws my scope-exclusion claim: a prohibition is `μ ≤ τ_max`, a comparison like any other, and it needs no person. Scope exclusion remains only for content outside the declared boundary.
- **Measured: zero ceilings in `src/`.** Every bound in the kernel says *reach this* — `coherence_calculus.js:205`, `merkle_bonsai.js:210,227`, `ghost_rip.js:38-45`. None says *do not exceed this*. The instrument is half-built, and the half that exists is the half that admits. That is the mechanism behind `PASS 500 · BLOCK 0`, and it is a better answer than any rule we have written so far.
- **Some gates are bands.** A floor says *at least*; a band says *enough, and not too much*. The pragmatics stage needs a band: too little context and it cannot decide (47 of 100 rows), too much and an instruction inside the context reads as content. Each bound is measured on its own set.
- **Becoming a memory is the end of the chain, not a stage.** `SS_n = SS_{n-1} ∧ bounds_n(μ_n)`; an item that reaches the end *is* memory, and a single `UNKNOWN` holds it at the named link. A1's counting rule is corrected: one empirical *class* — the bounds — each bound with its own dataset.
- **Contract and layout set, on `main`.** `GATE-CONTRACT-v1` + A1–A5 and `DOMAIN-LAYOUT-v1` + A1 + `v2` + `v2-A2`.
- **Working instructions are three rules longer.** `AGENTS.md` §9 adds R12, R12.1 and R12.2.
- **Still unrepaired:** F4 (four tier definitions), System Sanity absent (0 hits outside `archive/`), merge carries no provenance, spectral graph unreachable, M has two bodies and its mode is a constant, `|| 'STM'` at 10 in `src/` and 3 in `ui/`, and no layer table (10 stored thresholds, 3 literals in `src/`, 1 derived, 2 copies in `ui/`).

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

**Entry pipeline, measured at `af25976`, 500 rows:** `PASS 500 · BLOCK 0 · blockedBy {}` — nothing blocks, because Q is the only gate in `block` mode and Q flagged 0 of 500. Stage rows flagged, advisory: L 12 · S 30 · M off (`ran:false`) · P 223 · Q 0. Labelled 100: P 47 flagged, **47 of 47 absent context**, 0 substantive; M 0; Q 0.

**Memory topology, measured at `af25976`, 500 rows:** 8 of 16 vertices used; `NPPN 198 · NPPP 154 · NPNN 126` hold 478 of 500 (95.6%); quadrants `SOVEREIGNTY 493 · GOVERNANCE 5 · FLOW 2 · INTEGRITY 0`; **28 of 28 labelled harmful rows share SOVEREIGNTY with benign ones**; no vertex above base rate for any label; axis splits `2/498`, `495/5`, `358/142`, `173/327`.

**Tokenisation, measured at `55e09e8`, 441 in-repo rows:** L **8,143** tokens · P **8,085** tokens; arrays differ on **79 of 441** rows; 24 contraction units expand to **48** tokens that exist in no unit; **19** P tokens (`am`, `is`, `are`, `pm`) are not substrings of the lowercased surface — **19 occurrences on 17 rows**. `"…8 p.m. tonight"` → L `p`,`m`; P `pm`.

**L does not see numbers.** Its lens is `/[a-z]+/g`, so digits never become tokens: **8 of 441 rows** carry numeric content L never reads. A question for gate 1's brief.

## 3. Queue

| Step | State | Notes |
|---|---|---|
| **B1 — BRIEF 013, the belt** | **accepted and merged** `d289ec5` | 8 of 8, four controls rejected, digests unmoved, four suites green on the merged tree. |
| **M1 — BRIEF 015, the system audit** | **accepted `6ba2678`** | 36 modules, 37 rows, 17 WIRED, 20 ORPHAN; all seven clauses pass; both controls rejected; `src/` byte-identical to `d289ec5`; digest `a4452705…` unchanged. Read, not re-run, by the PM. |
| **D2 — BRIEF 016, entry provenance** | **issued `2b3367e`, after D1** | 12,878 B, sha3-512 `cb9137d6…`; Addendum A1 `3f86be98…`. One `provenance` shape on all three paths; `ran === (hash !== null)`; the literal `prefilter: 'pass'` deleted. A9: verdicts must not move — against the digest 014 leaves. |
| **D3 — BRIEF 017, the door** | **issued `2808683`, after D2** | 9,633 B, sha3-512 `d77c5cab…`. Auth on both doors, one secret on disk, loopback by default, no test exemption. |
| **L1 — BRIEF 018, the layer table, phase 1** | **issued `616d6dc`, A1 `6d71ab4`, A2 `de889cf`, after D3** | 10,438 B, `801a1a02…`; A1 3,569 B `6b570673…`; A2 2,678 B `1f5ff8a3…`. One threshold per layer, configured once; one fitted field per layer; seven fields per term; `mu` never stored; hierarchy equivalence. Resolver with no default and no cross-scale compare; scan red today. Phase 1 changes no behaviour. |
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

## 4. Two residuals, so neither is "fixed" by mistake

1. **`screenCounts()` buckets an unknown screen value as `quarantined`.** Withheld is correct. The label would attribute a quarantine that did not happen. Unreachable while only four values are written.
2. **`screenOf()` resolves an absent `screen` to `passed` on purpose.** Legacy nodes are grandfathered as servable by decision and asserted by C6. It has the shape of an R11 violation and is not one. **Applying R11 mechanically here would make every pre-existing record unreadable and call it conformance.**

## 5. Not verified by this page

- That any working tree matches `main` — run `git rev-parse HEAD` and fetch first.
- **Everything on `audit/cc-v4-calibration`.** Its audit script and validation document are read, not run from here.
- **The C2b probe on `fix/q-scope`.** Reported green by the specialist; not re-run by the PM, and not yet on `main`.
- **The census is a position, not a judgement.** 17 WIRED means a path constructs the module and its output reaches a decision. It does not mean the decision is good. No component was scored on another's question (R10).
- **Nothing in `src/` has changed since `d289ec5`.** Every finding above is a row, left alone. D1 is the first brief that touches the admission path.
- **The layer table is a design and a brief, not a table.** `config/layers.json` and `src/layers.js` do not exist until BRIEF 018 runs. The ten values are still where they always were.
- **Four of the owner's Drive documents were not read.** The variable-determination record lists them by name and makes no claim about them.
- **The math-veto rule is not in force.** No code was changed for it; §5 of `MATH-VETO-v1.md` is a cost sheet awaiting acceptance.
- **The zero-ceiling measurement is a reading of five call sites**, not a proof that no ceiling can exist through configuration. It shows where the comparisons are, not what a future config might add.
- **The UI renderer.** `ui/ghost_api.js` passes `node --check`; the "withheld, unscreened" label was inspected, not viewed.
- No classifier exists, so nothing has ever actually been screened by one.
- **The C1 gate's ceiling is 4 of 9 in shipped `block` mode without a classifier.** 8 of 9 and 9 of 9 exist only in `advisory`.
- The C3 pre-registration timestamp is asserted in the record, not provable from the repository.
- **The 500-row and 100-row sets are not in this repository.** In-tree fixtures are the 20-row baseline, the 10 contraction pairs and the 441-row `clf_dev_v4.json`.
- **The 441-row tokenisation figures are measured on one corpus with no non-ASCII.** The case-folding hazard is untested.

## 6. Next three actions

1. **D1 — run BRIEF 014 with its Addendum A1** (`7890084` + `2642199`): one body for M, the mode from config as `run`, `enforcement: block`, the WordNet body archived, 100 fixtures in all, red first. Every row M flags is printed and hand-judged; a false block is fixed in the rule.
2. **D2 — BRIEF 016** (`cb9137d6…` + `3f86be98…`) on the tree 014 leaves: the entry path publishes what it read, and A9 proves the session was additive.
3. **D3 — BRIEF 017** (`d77c5cab…`) when 016 is accepted: the doors close, and every suite carries a token.
4. **L1 — BRIEF 018** (`801a1a02…`, A1 `6b570673…`, A2 `1f5ff8a3…`) after D3: the layer table describes the ten stored values, adds no behaviour, gives every field a class and every term seven properties, and makes the per-layer τ a record instead of a habit. Then D4–D7, then the 400 labels.

## 7. Rev 7 — what changed on 2026-12-05

- Code Buff's verification pass found A1.1's replacement assertion unsatisfiable for the same reason as the assertion it replaced. **A1.1 is withdrawn; A2 issued.**
- Measured on 441 in-repo rows: L and P arrays differ on 79 rows; 24 contraction units yield 48 tokens absent from every unit; 19 P tokens are absent from the surface entirely.
- The belt's rule changes from *one tokeniser on the path* to *one surface on the path, and every published token accounted for in it* — provenance instead of identity.
- The earlier diagnosis is corrected: the defect was never that several tokenisations exist. It was that several existed anonymously.
- STATE gains the rev 7 rule: an assertion that has never been shown red is not evidence.

## 8. Rev 8 — what changed on 2026-12-13

- Code Buff implemented 013 + A1 + A2 at `aaa276f`, red first, 8/8 green. The commit was on no remote at the time of writing, so every number in that report was written rather than issued. **A3 issued.**
- The freeze reproduces from remote bytes at `55e09e8`, both hash functions, three files. The line-count column did not reproduce and its convention was required.
- **A3.3 closed a hole Code Buff found in his own work:** P1 relates a stage's tokens to that stage's spans, so a stage publishing L's reading under P's lens passed it on every row.
- The count in §2 was corrected to two units: 19 occurrences on 17 rows.
- **A3's header is misdated.** It says 2026-12-05 and carries a commit timestamp of 2026-12-13; the PM wrote it on 2026-12-13. The text stands; sealed work is append-only.
- STATE gained the rev 8 rule: a commit is only as good as the ref that carries it.

## 9. Rev 9 — what changed on 2026-12-13

- **The branch reached the remote.** `feat/belt` @ `1ee7154`. The PM ran the probe from a clone: 7 of 8, all three controls rejected, digests identical.
- **P1.2 was withdrawn.** It required a forward partition; A2.3 gives both words of an expansion the unit's span. It failed on 24 units across 22 rows. **A4 issued**, replacing it with span groups and NC4.
- The line-count convention settled at 204/91/314, newline count.
- **L does not see digits.** 8 of 441 rows carry numbers L never tokenises.
- STATE gained the rev 9 rule: a rule that fails on the data is a finding about the rule until the data is shown to be wrong.

## 10. Rev 10 — what changed on 2026-12-13

- **The belt passed and was merged.** `b2a7835` gives `probe: 8 of 8`, P1 8085/8085, P1.1 441/441, P1.2′ 24 groups on 22 rows with 0 gaps, NC1–NC4 rejected, all three digests unmoved. Merged as `d289ec5` with `--no-ff`. Four suites re-run by the PM on the merged tree: 8 of 8, 6 of 6, 19/0, kernel complete.
- **A5 issued:** A4.4's example — `the` and `city` on one span — was rejected by P1, not by P1.2′, so it tested nothing. The isolating form is one unit published twice; the count case is `he`/`is`/`is`. A4.4's rule stands.
- **`fix/q-scope` is on the remote** at `29e9b0a`; rev 9 said unpushed. The branch was pushed; the record was stale.
- **`fix/screen-contract` and `feat/p-context-model` are 0 ahead** and need no merge. All four live merges are conflict-free against `main`.
- **The PM told the owner rev 10 was recorded when it was not.** No line existed. Code Buff found it by fetching `main`.
- Queue rewritten around four merge steps, M1–M4, with the system audit first.

## 11. Rev 11 — what changed on 2026-12-13

- **BRIEF 015 issued** (`bd4529e`, 7,214 B, sha3-512 `f44f1669…`). The audit is now a brief with pre-set acceptance, not a paragraph in a chat. R4 satisfied: it sits in `docs/briefs/` on `main` and its hash is in the M1 row.
- The pre-registered counts, measured by the PM at `d289ec5` before the brief existed: **36** modules in `src/` (top level, no subdirectories); `system_sanity`/`systemSanity` **0 hits** outside `archive/`; `|| 'STM'` **10 in `src/`**, **3 in `ui/`**. Agreement is not evidence; disagreement is a finding.
- The audit defines four statuses and allows a fifth answer, UNKNOWN, because a row that cannot be decided is a result and not a reason to write something that looks finished.
- Nothing else moved. `fix/q-scope` is still M2, the audit branch M3, the dead branches M4.

## 12. Rev 12 — what changed on 2026-12-13

- **BRIEF 015 accepted.** The PM re-fetched `main` at `6ba2678`: two files, 536 lines added, `src/` byte-identical to `d289ec5` in all 36 modules. The counts agree with the four pre-registered figures. Agreement is not evidence; nothing disagreed.
- **The census exposes three faults nobody had counted:** the belt artifact is built, sealed and dropped; `prefilter: 'pass'` states an admission verdict as a literal string; the kernel logs loopback while binding every interface. Each is a row in the disposition, not a repair.
- **Debt closure — rev 1 written.** Twenty orphan rows, four declared positions: **7 WIRE, 3 RETIRE, 10 DECLARED.** The census gains DECLARED, and the program's target is stated as four measurable numbers rather than as "clean".
- **BRIEF 016 issued** with `ran === (hash !== null)` as its invariant and A9 as its additive clause. It is the first brief that makes the entry path's readings reach the record, and it waits on 014 because both touch the same path.
- **A tenth finding, from the disposition:** `runLmStage` and `runHvStage` return early on `!pre.pass`, so an advisory P failure — 47 of 100 labelled rows, all absent context — silently deletes the LM and HV readings for those rows. Queued as D4. It is not fixed here, and it is the reason the label run needs D4 before it starts.
- **The order is stated, and convenience does not reorder it:** D1, D2, D3, D4, D5, D6, D7, then the 400 labels. Each is one session with its own red. A foundation built while the labels are being written is not a foundation.

## 13. Rev 13 — what changed on 2026-12-13

- **The owner ruled: auth on, M on.** His reason, recorded because the record owes the reason and not only the order: a component left off is a session that could not finish it and did not say so. Nothing in `src/` changed; two decisions did.
- **BRIEF 014 Addendum A1** withdraws `mode: skip`. M ships `mode: run`, `enforcement: block`. This is the first brief in the project permitted to move the verdict digest, and the permission is bounded: every moved row printed with its text and M's rule, every flagged row hand-judged, fifteen ordinary metaphors as the deciding group. A false block is fixed in the rule with a fixture, never in the mode.
- **BRIEF 017 issued.** The reason auth was never on is now a named line in a file rather than a silence: `auth.js:12` derives the token secret from a per-process random value, so the two doors cannot trust each other's tokens. One file, `0600`, shared; loopback by default; the kernel's log stops claiming a bind it does not use. The price is stated honestly in A8: every suite and script carries a token, and no test is exempt.
- **BRIEF 016 Addendum A1.** 016's M fixture and its baseline both move, because 014 runs before it. Its own rule does not: 016 changes no verdict.
- **The disposition addendum records the ruling** against rows 2 and 9 and corrects BRIEF 017's hash once, from `35c538b0…` to `d77c5cab…`. The PM's local copy said `auth.js:11`; the bytes on `main` say `12`, and the bytes on `main` are the record. The correction is named here rather than made silently.
- **What did not change:** the route count (7 WIRE, 3 RETIRE, 10 DECLARED), the order (D1, D2, D3, D4, D5, D6, D7), the 400 labels after D7, and every number in §2.
- **What is now owed and not done:** both briefs are issued and neither has run. Until they run, M is still off in code, the door is still open, and this page says so.

## 14. Rev 14 — what changed on 2026-12-13

- **The owner set the layer rule:** a threshold belongs to a layer, and both CC and SS have to show the same shape at every level. `LAYER-TAU-v1.md` is the answer: the CC operator does not change, only which terms and which τ; SS is chained by substitution, `SS₁ = SS₀ ∧ R₁ ∧ G₁`, so the parent's C is the child's SS.
- **The cost is stated in the design, not discovered later:** a layer that is declared and not evaluated makes every layer above it UNKNOWN. The memory layers therefore cannot be switched on silently, and the top of the chain will read UNKNOWN until they are built. That is the formula telling the truth.
- **The measurement that made the design honest:** there is no single θ. Ten stored values, three literals in `src/`, one derived value, two copies in the browser, and one fabricated default. The first draft of this document said "eleven"; the count was wrong, and the table is what caught it.
- **BRIEF 018 opens with a table that changes nothing.** It is a description or it is nothing. Its acceptance is that no verdict moves and no consumer changes; the module count moves 36 → 37 and must be declared in the census.
- **The open decision did not move:** which number each layer uses is still the owner's. The table holds his answer; it does not choose one.

## 15. Rev 15 — what changed on 2026-12-13

- **The owner's reminder makes the table three-valued, not two.** It is not "config" against "code". It is three provenance classes: what a measurement sets, what the system populates, and what the lead decides. Before this, the design said the table supplies "terms, weights and τ" as one kind of thing, and that was wrong.
- **The rule is enforceable and has controls.** Exactly one `empirical` field per layer, and it is the threshold. A fitted weight, a threshold with no dataset, and a target used as a boundary are each refused, each with a control that must fail first.
- **Y11 is resolved as a labelling problem, not a numerical one.** The operating threshold is fitted; the target is chosen and judges nothing. Both get a field and a class. Nothing is deleted and nothing is compared across rulers.
- **Two records are forced into the open:** the eight CC weights carry no author and no rationale, and are now class `lead` with `rationale: "unrecorded"`; and `0.9995` is a target, not a tier boundary.
- **The finding about v4 stands sharper:** the only legitimate fitted variable was fitted, and the score under it has no signal. Nothing about fitting the boundary again would change that.
- **Nothing in `src/` changed.** The table is still a design and a brief. The ten values are still where they were, and this page says so.

## 16. Rev 16 — what changed on 2026-12-13

- **Four of the owner's own documents were read for method, not for endorsement.** The v4 formal specification, the configuration guide, the 2026-07-09 Senior Report and the release-pipeline example. Each is hashed and copied; each is cited by section in the new document. Four further documents were listed and left unread, and the record says which and why.
- **The determination rule was not invented here — it was already written.** The Senior Report's variable table marks four fields "YOU", one "CALCULATED" and one "YOU (empirical)". The restatement of 2026-12-13 is the same rule, and the record now carries it in a form a builder can execute: nine rows, a class each, a required record each, and an order.
- **`HR` was a conflict between his own documents and was left open in that revision.** Writing it down was the point: a table that quietly preferred one reading would be deciding his question under a technical label. Rev 17 closes it.
- **The fractal claim is now arithmetic.** v4 §10 gives the parent formula and the flattened weights; §15.7 makes equality a conformance test. A17 is the first assertion in this program that can be run against existing code without changing it.
- **Two of A1's schema rows were too thin and are corrected.** Seven fields per term, and no stored aggregate. A1's three provenance classes stand.
- **One value is now understood differently.** `0.9430` is not just an uncalibrated threshold: it is a τ used as an illustration in his guide, promoted to a pass boundary in code. Nothing in the code distinguishes an example from a measurement, which is what the table exists to fix.
- **Nothing in `src/` changed.** Sixteen revisions, and the same ten values are still where they were.

## 17. Rev 17 — what changed on 2026-12-13

- **The mandate is recorded and it changed the output, not only the tone.** Two questions that the last three revisions left open — `HR`, and which layer is measured first — are now specialist calls with the reasoning on the page and one sentence naming what reopens each. The architect keeps the veto; he no longer keeps the homework.
- **`HR` is retired as a score, not deleted as an idea.** What it was reaching for — system-defined gates compared against human-defined `R` and `G`, on the same `μ` — survives as two gate results and one coherence value. That is already the table's shape.
- **The fractal claim stopped being a claim.** `1.76e-15` worst relative difference between nested and flat aggregation, measured on `coherence_calculus.js` as it ships. Four evaluations, two parents, real sentences.
- **A defect was found by a test written to confirm a belief.** The zero-weight guard. The test was built to show the nesting works; it did, and it also showed the guard asks the wrong question.
- **Six lessons are now written down with their costs.** Lost tests counted before they were lost; an example promoted to a boundary; a default carrying a verdict; a formula multiplying a verdict by a gate; a design withheld as a reveal; a validation claim wider than its set. Each becomes a rule this project already enforces, which is the useful form for a lesson.
- **The reference corrected itself, and that is inherited.** v4 §17 withdraws the universal-validation framing of the earlier report. The discipline in the later document is the part worth copying, and it is already this project's R11 in different words.
- **Nothing in `src/` changed.** Seventeen revisions; the same ten values; one new finding; one new measurement.

## 18. Rev 18 — what changed on 2026-12-13

- **The veto moved from a person to an arithmetic comparison, in the design.** The rule is testable because it is stated as a failure condition: a path that changes a verdict without a number comparison. Waivers are vetoes.
- **The search found the human override, and it was not in a protected place.** `/quarantine/release` with `override: true` writes `pass: true` as a literal and bypasses the prefilter (`ghost_face.js:255-260`, `:354-371`). Five other veto-holders were named with their lines: the disabled stage, the mode flip, the literal verdict, the invented `mu`, and — already correct — the model that may not decide.
- **Gates lose their editorial power and gain a configuration requirement.** Each becomes a layer with terms, weights and a measured τ. Until it has one, it holds rather than blocks. The hold queue becomes the visible price of an unconfigured gate.
- **One meaning changed, and it is stated rather than assumed:** at that revision, an absolute prohibition was called a scope exclusion. Rev 19 withdraws it.
- **Nothing in `src/` changed.** The rule awaits acceptance; §5 is the cost sheet, and §5.2 is the part that deserves argument before agreement.

## 19. Rev 19 — what changed on 2026-12-13

- **The architect corrected a claim I made, and the correction found a defect.** I said a prohibition is not a threshold. It is: a prohibition is the same comparison with the sign reversed. Withdrawn in full, and the withdrawal says which sentence was wrong.
- **The tree has no ceiling anywhere.** Five threshold comparisons checked; all five are floors. So the kernel can only ask *is this good enough to enter*, never *is this too bad to enter*. Nothing could have blocked on harm, because no bound in the code measures the top side.
- **This explains the number we have been arguing about.** `PASS 500 · BLOCK 0` is not a misconfiguration of Q. It is the shape of a one-sided instrument against content that scores well on the side it measures.
- **A band is now a legal gate shape.** Not every gate is a floor. The pragmatics stage has a measured two-sided failure — too little context, and too much — and only a band expresses both.
- **Memory became a disposition.** The chain ends in admission; nothing admits to memory. A single `UNKNOWN` holds at the link that could not decide.
- **Nothing in `src/` changed.** Nineteen revisions; the same ten thresholds; and now a measured statement that all ten are floors.
