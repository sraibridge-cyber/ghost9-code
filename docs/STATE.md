# State of play — rev 8

Last written by PM Buff: 2026-12-13. Live page, corrected in place. When this page and **Calibration Record 001** disagree, the record wins and this page gets an addendum line.

**Main:** this commit; parent `4cea151`. **Open branches:** `fix/kl1-contractions` @ `55e09e8` (BRIEF 011, **accepted**, one commit, unmerged); `audit/cc-v4-calibration` @ `5ced8f8` (measurement only, held); `fix/q-scope` @ `29e9b0a` (C2b, **unpushed**, F2). **`feat/belt` is not on the remote** — reported at `aaa276f`, no ref, `raw` and `contents` both 404.

> **Fetch rule, added rev 6.** A claim about the tree is only as good as the fetch behind it. Every report that says a file or commit is absent prints `git remote -v` and `git ls-remote origin main` first. On 2026-12-04 a report declared `1c3f884` and BRIEF 013 absent while both were on `main`; the clone had not fetched.

> **Rule, added rev 7.** A claim about a measurement is only as good as the numbers behind it. Every correction accepted here names the base commit and the count, and every assertion issued here is required to have been shown red at least once.

> **Rule, added rev 8.** A claim about a commit is only as good as the ref that carries it. A report may describe a commit on a local branch; it may not ask for acceptance of one. The red is evidence only when the run that produced it can be repeated from the remote, so the push precedes the review.

---

## 1. Where things stand

- **Source repository:** `sraibridge-cyber/ghost9-code`. Weights excluded, pinned by `models/*/manifest.json`.
- **Sealed archive:** `sraibridge-cyber/ghost9` @ `0c34b39`. Do not touch, do not select as a project, never force into it.
- **C2a merged and verified.** Content leaves only through a screened node, from one predicate both doors import. Pending nodes are listed and never read. Block mode fails closed at `QC` when no classifier is reachable.
- **C3 measured, pushed and independently reproduced.** CC v4 does not detect fabrication: AUC `0.500`, exactly chance. It is a better contradiction detector (`1.000`) and harm-register detector (`0.938`) than v3.2. Nothing is wired.
- **BRIEF 011 accepted.** `fix/kl1-contractions` @ `55e09e8`, off merge `47725af` (two parents, `--no-ff`). Contractions expand in `tokenize()`; **0 of 10 pairs asymmetric**, `p_context_model_probe` 8/8, regression 19/0, kernel integration 25/25. Hashes reproduced from the tarball: `gate_pragmatic.js` `f14f9900…`, `gate_lexical.js` `bd737915…`, `prefilter.js` `9cab60db…`. U+2019 forms left out by measurement: the corpus has **0** curly apostrophes, 228 ASCII.
- **BRIEF 013 issued, implemented and unpushed; acceptance corrected three times.** `docs/briefs/BRIEF-013-the-belt.md` (`1c3f884`, 10,430 B, sha3 `c1dd063b…`), `BRIEF-013-Addendum-A1.md` (`28e21e2`), `BRIEF-013-Addendum-A2.md` (`7f640c5`) and `BRIEF-013-Addendum-A3.md` (`4cea151`, 6,950 B, sha3-512 `54dac487…`). A2 **withdraws A1.1 in full**: its replacement assertion was the assertion it had just killed. A3 becomes provenance — *every published token resolves to a span of the surface or to a declared derivation from one* (rule P1) — and A4 becomes per-stage slice exactness. A3 adds P1.1–P1.3: the lens is recomputed from the surface, spans must be a forward partition, and a stage publishing L's reading under P's lens must be rejected by a third negative control. **The implementation is written, not issued:** `aaa276f` on `feat/belt` exists on one machine and no remote.
- **The belt freeze reproduces from the remote.** At `55e09e8`, hashed by the PM from remote bytes: `src/prefilter.js` 9,124 B sha3-512 `9cab60db…` / sha3-256 `f718c85d…`; `src/gate_lexical.js` 6,530 B `bd737915…` / `78c3f999…`; `src/gate_pragmatic.js` 10,714 B `f14f9900…` / `a883481b…`. Both functions agree with the specialist's table and with rev 7. The line-count column does not reproduce (204 against 205 on all three); the convention must be stated.
- **BRIEF 014 issued, not started.** `BRIEF-014-M-body.md` (`7890084`, 8,839 B, sha3 `dbd323bc…`). M's body decided: the live checks stay, the WordNet harm/cohesion body goes to `archive/superseded/2026-12-04/`, harm categories reserved for H, mode moves into `config/m_gate.json` as `skip`.
- **Contract and layout set, on `main`.** `GATE-CONTRACT-v1` + A1–A5 (five questions; one job each; gates judge and the router disposes; the filter line; blocking is not forgetting) and `DOMAIN-LAYOUT-v1` + A1 + `v2` + `v2-A2` (admission invariants vs address poles; two graphs).
- **Working instructions are now three rules longer.** `AGENTS.md` §9 adds R12 (refuse the criterion, with a measurement), R12.1 (an assertion that cannot fail is not an assertion) and R12.2 (neither agent is exempt). Appended under §8; no rule above is edited.
- **Still unrepaired:** F4 (four tier definitions), System Sanity absent, merge carries no provenance, spectral graph unreachable (strings only, `ghost_persistence.js:313`/`:366`), M has two bodies and its mode is a constant, `|| 'STM'` at 10 sites against AGENTS.md's 8.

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

**Tokenisation, measured at `55e09e8`, 441 in-repo rows:** L **8,143** tokens · P **8,085** tokens; the two arrays differ on **79 of 441** rows; 24 contraction units expand to **48** tokens that exist in no unit; **19** P tokens (`am`, `is`, `are`, `pm`) are not substrings of the lowercased surface at all, which is **19 occurrences on 17 rows** — two units for one figure, both recorded from rev 8. `"…8 p.m. tonight"` → L `p`,`m`; P `pm`. This is why the belt carries spans, not one array.

## 3. Queue

| Step | State | Notes |
|---|---|---|
| **B1 — BRIEF 013, the belt** | **implemented, unpushed — not issued** | Artifact module; L publishes tokens + offsets; P publishes tokens + origins; each stage names its lens; one seal per stage; surface preserved. Acceptance pinned to the 20-row baseline, the 10 pairs and the 441-row `clf_dev_v4.json`, plus a token digest that must not move. Additive: no verdict may move. Three controls must be red before green: P handed L's array, a stage with no origins, and (A3) a stage publishing L's reading under P's lens. |
| **B2 — BRIEF 014, M's body** | issued, after B1 | Both touch `prefilter.js`. Ships `mode: skip`; flipping it is a separate dated decision. |
| **B3 — L** | next after B2 | Its question is already right. Offsets and evidence arrive with 013; then its **miss rate** measured — gibberish it accepts. |
| **B4 — S** | after B3 | 30 of 500 flagged, all eight hand-read rows well-formed. Needs hand-classified ground truth, then a rebuild on named defects or an honest retreat to `undecidable`. |
| **B5 — router** | before H | The packet, one policy table, one disposition, one audit line, no per-gate blocking; refusal writes (A5). |
| **B6 — P absence→`undecidable`** | before P-REF | Turns 47 artifact-only failures into holds. P-REF itself waits on labels 101–500 and a context-bearing corpus. |
| **B7 — H** | after the router | Built from nothing. The 38 old patterns become evidence, not body. |
| **C2c — A8 bounded settle** | queued | Fails on timeout, not retry-until-green. |
| **C9 — population audit** | before C4 | Must precede any threshold work; `|| 'STM'` sites are part of it. |
| **C5 / C4 / C6 / C7 / C8** | queued | Sanity, thresholds, wiring audit, merge measured, provenance. |
| **C2b — Q pattern scope** | done in content, unpushed | A7 green; Q3/Q4 stay `KNOWN_LIMIT`. |
| **C2d / C2a.2** | latent | Gap mechanism for `keep X from Y`; unknown screen label. |

## 4. Two residuals, so neither is "fixed" by mistake

1. **`screenCounts()` buckets an unknown screen value as `quarantined`.** Withheld is correct. The label would attribute a quarantine that did not happen. Unreachable while only four values are written.
2. **`screenOf()` resolves an absent `screen` to `passed` on purpose.** Legacy nodes are grandfathered as servable by decision and asserted by C6. It has the shape of an R11 violation and is not one. **Applying R11 mechanically here would make every pre-existing record unreadable and call it conformance.**

## 5. Not verified by this page

- That any working tree matches `main` — run `git rev-parse HEAD` and fetch first.
- **Everything on `fix/q-scope`.** Unpushed; its six Q lines, its C1 counts and A8's 3-of-3 are reported, not reproduced.
- **Everything in the belt report.** `aaa276f` is on no remote: no `feat/belt` ref, 404 from `raw` and from the contents API. Its 8/8, its both-controls red, its 8,085/8,085 and 8,143/8,143, its two token digests, its verdict digest, its file hashes and its 494/16 scope are the specialist's own measurements. The freeze in §1 was re-derived by the PM; nothing else was.
- **The UI renderer.** `ui/ghost_api.js` passes `node --check`; the "withheld, unscreened" label was inspected, not viewed.
- No classifier exists, so nothing has ever actually been screened by one.
- **The C1 gate's ceiling is 4 of 9 in shipped `block` mode without a classifier.** 8 of 9 and 9 of 9 exist only in `advisory`.
- The C3 pre-registration timestamp is asserted in the record, not provable from the repository.
- **The 500-row and 100-row sets are not in this repository.** They live in the PM's working set; in-tree fixtures are the 20-row baseline, the 10 contraction pairs and the 441-row `clf_dev_v4.json`.
- **The 441-row tokenisation figures are measured on a single corpus with no non-ASCII.** The case-folding hazard is untested; A4 requires the slice assertion on every row rather than trust in this corpus.

## 6. Next three actions

1. **Push `feat/belt`, then close P1.** No merge, no PR, no amend. Then NC3 red before it is green, P1.1 and P1.2 on 441 rows, and the digests unchanged from the freeze in §1. A green 8/8 on an unpushed branch is a recollection, not evidence.
2. **Then BRIEF 014** on top of the accepted belt.
3. **Then gate 1 (L)**, the first gate brief of the walk-through — offsets, evidence, and its miss rate.

## 7. Rev 7 — what changed on 2026-12-05

- Code Buff's verification pass found A1.1's replacement assertion unsatisfiable for the same reason as the assertion it replaced. **A1.1 is withdrawn; A2 issued.**
- Measured on 441 in-repo rows: L and P arrays differ on 79 rows; 24 contraction units yield 48 tokens absent from every unit; 19 P tokens are absent from the surface entirely (the `p.m.` → `pm` case is the sharpest).
- The belt's rule changes from *one tokeniser on the path* to *one surface on the path, and every published token accounted for in it* — provenance (rule P1) instead of identity. The negative control is mandatory: the assertion must be shown red when P is handed L's array.
- The earlier diagnosis is corrected in the record: the defect was never that several tokenisations exist. It was that several existed anonymously.
- STATE gains §5's last bullet and the rev 7 rule: an assertion that has never been shown red is not evidence.

## 8. Rev 8 — what changed on 2026-12-13

- Code Buff implemented 013 + A1 + A2 on `feat/belt` at `aaa276f`, red first, 8/8 green, no verdict and no token digest moved. **The commit is on no remote**, so every number in the report is written rather than issued. **A3 issued** (`4cea151`).
- The freeze reproduces from remote bytes at `55e09e8`, both hash functions, three files. The line-count column does not reproduce and its convention must be stated — the only figure in the report that could not be checked.
- **A3.3 closes a hole Code Buff found in his own work.** P1 relates a stage's tokens to that stage's spans, so a stage publishing L's reading under P's lens passes it on every row. P1.1 recomputes both readings from `art.surface`; P1.2 requires spans to be a forward partition; NC3 must be shown red. This is R12.1 applied to the PM's own rule, one day after the rule was written.
- The count in §2 is corrected to two units: 19 occurrences on 17 rows. The specialist's earlier 17 and the PM's 19 were both right about different things.
- **A3's header is misdated.** It says 2026-12-05 and carries a commit timestamp of 2026-12-13; the PM wrote it on 2026-12-13. The text stands; only the date is wrong, and it is not edited because sealed work is append-only.
- `AGENTS.md` §9 added R12, R12.1 and R12.2. STATE gains §5's belt bullet and the rev 8 rule: a commit is only as good as the ref that carries it.
