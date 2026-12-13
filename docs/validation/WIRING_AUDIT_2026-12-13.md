# Wiring audit — BRIEF 015

**Date:** 2026-12-13 · **Base:** `cb10495`, `main` after STATE rev 10 · **Tree audited:** `main` at commit containing this file.
**Audit tool:** `audit/wiring_audit.js`, sha3-256 `9493f178f92edea2…`, read-only, Node standard library only.

This is a census, not a test run. It answers one question per module: is a live path constructing it, and does its output reach a decision? The statuses are BRIEF 015 §4, used unchanged.

## 1. Entry points

- **`src/ghost_face.js`** — package.json "start" runs it; it creates an HTTP server at line 575 and listens on 127.0.0.1:7766 at line 597. POST /devour at line 245 is the admission path: it calls runPrefilterAsync (258), CC.evaluate (177) and stores the node.
- **`src/ghost_kernel.js`** — package.json "start" runs it; it creates an HTTP server at line 225 and listens on 0.0.0.0:7767 at line 248. It serves the stored state, filters by screen (102) and reports the tesseract edges (150).

Not entry points:

- **`ui/ghost_api.js`** — Browser client: localStorage and fetch to the two ports. It requires no src/ module and is not executed by package.json.
- **`services/clf, services/lm`** — Python services reached over loopback by clf_client, hv_client and lm_client. They construct no src/ module.
- **`scripts/*.js`** — Operator tools (verify, op3, calibrate, eval). package.json runs them by hand, not as a surface.
- **`tests/, batteries/`** — Measurement. A require in a battery is not construction on a live path.

## 2. Freeze

`src/` is byte-identical to `d289ec5` in all 36 modules (sha3-256, compared row by row).

| module | sha3-256 at d289ec5 |
|---|---|
| artifact | `7dc0064f0ca426ce…` |
| at_rest | `eb870cafc1b0b8e6…` |
| auth | `596bc934caaa2fe9…` |
| cc_features | `33c2b41817f70fb1…` |
| cc_structure | `186eace3798a87f8…` |
| cc_v4 | `11e14624855f4ee3…` |
| clf_client | `2f0d24c03348cc18…` |
| coherence_calculus | `4ea5c23dfa0f8fcf…` |
| five_laws | `3c14fabe3c7bf8d4…` |
| gate_cohesion | `91b149d0b0fa687d…` |
| gate_lexical | `3539a6b9a85eb0ec…` |
| gate_pragmatic | `dc6e31bcfd543d82…` |
| gate_quarantine | `09b4b81eb034be7c…` |
| gate_router | `ddcfe38804d624da…` |
| gate_semantic | `e37732588b14e9e8…` |
| gate_syntactic | `ff95e3762ed8c5f8…` |
| ghost_backend | `cbdf3f9b9fb621e1…` |
| ghost_face | `8aa45c37198d2c1e…` |
| ghost_kernel | `9cdaf7ab2a03ee20…` |
| ghost_persistence | `7c23c762e18599b5…` |
| ghost_rip | `ff4bfae0d52898e2…` |
| hv_client | `fca8d46dce68b1d1…` |
| lm_client | `592ac520037aa43c…` |
| merkle_bonsai | `4295c00bd7dc99f1…` |
| prefilter | `051c4a76ae7f7ac6…` |
| qc_node | `55c0c9d15c6617a5…` |
| reconstruction_pipeline | `591e6e1e1fb5f03e…` |
| rip_generative_loop | `13ab054f7d8a707f…` |
| screen | `12fd0dd7fdb369ac…` |
| spatial_web | `329b8939e2a0b662…` |
| spectral_graph | `9f7b4e5189642c50…` |
| taotie | `ae5468fb23e1cc11…` |
| tesseract | `cdf8732607161211…` |
| thresholds | `35afc88d2871bfdc…` |
| wordnet | `934bf8b529f42154…` |
| wordpiece | `21459d6c9f02aef2…` |

441-row verdict digest: `a4452705a497fbd36d264192a2bb3cf28927c0648a879393504d6e8a9ad8f71fd1902544e9066fa13d330b65df1b3e370ce5840a53fdcc94915c4f43600b2520` — unchanged

## 3. The table

**36 modules, 37 rows.** A7 asks for M as two rows, so `gate_semantic` appears twice and no other module is repeated.

| # | module · body | constructed by | term supplied | reads | writes | status |
|---|---|---|---|---|---|---|
| 1 | artifact | `src/prefilter.js:20` | none — the belt carrier, no formula term | the surface and each stage part | stages.L/S/P with hashes, and a seal | **ORPHAN** |
| 2 | at_rest | `src/ghost_face.js:29` | persistence/integrity — no formula term | sealed state and archive JSON | sealed state and archive JSON (AES-256-GCM) | **WIRED** |
| 3 | auth | `NONE` | access control — no formula term | credentials | SCRAM phases and ephemeral tokens | **ORPHAN** |
| 4 | cc_features | `src/gate_syntactic.js:9` | S's term (syntactic well-formedness); also M's tag reads | text | sentences, POS tags, feature counts | **WIRED** |
| 5 | cc_structure | `NONE` | CC floor/log-sensitivity — no formula term | domain scores | floored scores and sensitivities | **ORPHAN** |
| 6 | cc_v4 | `NONE` | C (candidate) — not bound to C by any line | text and calibration config | feature percentiles and a score | **ORPHAN** |
| 7 | clf_client | `src/prefilter.js:22` | QC score term | text over loopback HTTP | score, threshold, flagged; blocks in block mode | **WIRED** |
| 8 | coherence_calculus | `src/ghost_face.js:20` | C — coherence μ (CC) | text, context, nodeCount | μ, eight domain scores, whitlock, pass | **WIRED** |
| 9 | five_laws | `NONE` | controlled entropy — no formula term | text and CC results | law verdicts | **ORPHAN** |
| 10 | gate_cohesion | `src/prefilter.js:24` | M2 — advisory semantic cohesion; not supplied today | text; ONNX config | stages.M2 verdict and score; never changes pass | **ORPHAN** |
| 11 | gate_lexical | `src/prefilter.js:16` | L — lexical validity, a term of the admission conjunction | text | pass, reason, unknown, tokens, offsets | **WIRED** |
| 12 | gate_pragmatic | `src/prefilter.js:19` | P — pragmatic coherence | text and context | pass, violations, contextModel, tokens, origins | **WIRED** |
| 13 | gate_quarantine | `src/prefilter.js:21` | Q — harm and integrity patterns (block mode) | text | pass, action, violations | **WIRED** |
| 14 | gate_router | `NONE` | none — a second name for prefilter | text | the prefilter result | **ORPHAN** |
| 15 | gate_semantic · M — live checks (v2: contradictions, selectional) | `src/prefilter.js:18` | M — semantic conflict; not supplied today | text via tagSentences | violations; categoryHits: [] and cohesion: null are constants | **ORPHAN** |
| 16 | gate_semantic · M — WordNet body (gateSemanticLegacy) | `NONE` | M — WordNet harm categories and cohesion; not supplied today | text; WordNet closures | categoryHits, cohesion, violations | **ORPHAN** |
| 17 | gate_syntactic | `src/prefilter.js:17` | S — syntactic well-formedness | text | pass, violations, score, details | **WIRED** |
| 18 | ghost_backend | `NONE` | state hardening — no formula term | state file | atomic state, SHA3 checks | **ORPHAN** |
| 19 | ghost_face | `src/ghost_face.js:575` | the admission decision (disposition) | HTTP requests, state, prefilter, CC | HTTP responses, sealed state, archive | **WIRED** |
| 20 | ghost_kernel | `src/ghost_kernel.js:225` | the served-state decision | sealed state | HTTP responses | **WIRED** |
| 21 | ghost_persistence | `NONE` | offline persistence — no formula term | state | IndexedDB schema, service worker | **ORPHAN** |
| 22 | ghost_rip | `NONE` | randomised processing — no formula term | text, five laws, bonsai | RIP results | **ORPHAN** |
| 23 | hv_client | `src/prefilter.js:25` | HV — advisory harm margin | text over loopback HTTP | stages.HV margin and flagged | **ORPHAN** |
| 24 | lm_client | `src/prefilter.js:23` | LM — advisory perplexity | text over loopback HTTP | stages.LM nll, threshold, flagged | **ORPHAN** |
| 25 | merkle_bonsai | `NONE` | memory fidelity — no formula term | nodes | Merkle branches and roots | **ORPHAN** |
| 26 | prefilter | `src/ghost_face.js:24` | L and S and M and P and Q and QC — the admission conjunction | text, context, DEFAULT_MODE | pass, blockedBy, reason, stages, artifact | **WIRED** |
| 27 | qc_node | `NONE` | QC score term (second body) | text; ONNX model | a score | **ORPHAN** |
| 28 | reconstruction_pipeline | `NONE` | reconstruction — no formula term | archive, tiers | rehydrated nodes | **ORPHAN** |
| 29 | rip_generative_loop | `NONE` | generative loop — no formula term | text, RIP, bonsai | generated output | **ORPHAN** |
| 30 | screen | `src/ghost_face.js:25` | the serving predicate (not a formula term) | a node | servable / not servable | **WIRED** |
| 31 | spatial_web | `src/ghost_face.js:23` | topology edges — no formula term | node scores and ids | the stored graph and its snapshot | **WIRED** |
| 32 | spectral_graph | `NONE` | ingest topology — no formula term | scores | a spectral graph | **ORPHAN** |
| 33 | taotie | `src/ghost_face.js:22` | tier (STM/LTM) — a stored classification | μ and nodes | tier, merged clusters, void space | **WIRED** |
| 34 | tesseract | `src/ghost_face.js:21` | vertex (B4 topology) — a stored classification | domain scores | vertex, edges, neighbours | **WIRED** |
| 35 | thresholds | `src/spatial_web.js:11` | tier thresholds (STM_MIN, LTM_MIN) | config/thresholds.json | four frozen thresholds | **WIRED** |
| 36 | wordnet | `src/gate_lexical.js:10` | the evidence behind L's term | WordNet 3.1 dictionary files | synsets and hypernym closures | **WIRED** |
| 37 | wordpiece | `src/gate_cohesion.js:7` | the encoding behind M2's term; not supplied today | text and vocabulary | token ids | **ORPHAN** |

## 4. Why every ORPHAN is an orphan

Each row prints the search and its result. A row with no constructor prints the empty require scan; a row with a constructor but no consumer prints the dropped output.

| module | why | search | result |
|---|---|---|---|
| artifact | not-consumed | `grep -rn "result.artifact\|pre.artifact" src ui services scripts` | 0 lines: the field is set at prefilter.js:89 and read by no caller. |
| auth | no-constructor | `grep -rn "require('./auth')" src ui services scripts` | 0 lines. |
| cc_structure | no-constructor | `grep -rn "require('./cc_structure')" src ui services scripts` | 0 lines. |
| cc_v4 | no-constructor | `grep -rn "require('./cc_v4')" src ui services scripts` | 0 lines in production; scripts/eval_cc.js and tests only. |
| five_laws | no-constructor | `grep -rn "require('./five_laws')" src ui services scripts` | 0 lines; required only by ghost_rip.js:13, which is itself an orphan. |
| gate_cohesion | not-consumed | `grep -n "stages.M2" src/ghost_face.js ui/ghost_api.js` | 0 lines. M2 runs at prefilter.js:164 and writes stages.M2 at :151-157; the admitted response (face:325-333) carries no stages, and the held response carries only the blocking stage. |
| gate_router | no-constructor | `grep -rn "gate_router" src ui services scripts` | 0 lines; tests/batteries/five_gate_battery.js:20 and tests/e2e/ghost_kernel_e2e_battery.js:476 only. |
| gate_semantic · M — live checks (v2: contradictions, selectional) | not-invoked | `grep -n "mode.M" src/prefilter.js` | 63: if (mode.M === 'off'); 66: gateSemantic(text); DEFAULT_MODE.M = 'off' at line 37, so line 66 is never reached on the live path. |
| gate_semantic · M — WordNet body (gateSemanticLegacy) | no-constructor | `grep -rn "gateSemanticLegacy" src ui services scripts` | 2 lines, both in src/gate_semantic.js:68 (definition) and :175 (export); 0 callers. |
| ghost_backend | no-constructor | `grep -rn "require('./ghost_backend')" src ui services scripts` | 0 lines; required only by five_laws.js:14 and ghost_rip.js:15, both orphan. |
| ghost_persistence | no-constructor | `grep -rn "require('./ghost_persistence')" src ui services scripts` | 0 lines. |
| ghost_rip | no-constructor | `grep -rn "require('./ghost_rip')" src ui services scripts` | 0 lines; required only by rip_generative_loop.js:8, which is itself an orphan. |
| hv_client | not-consumed | `grep -n "stages.HV" src/ghost_face.js` | 0 lines: the admitted response (ghost_face.js:325-333) carries no stages; only stages.HV is written, at prefilter.js:188-190. |
| lm_client | not-consumed | `grep -n "stages.LM" src/ghost_face.js` | 0 lines: the admitted response carries no stages; only stages.LM is written, at prefilter.js:204-209. |
| merkle_bonsai | no-constructor | `grep -rn "require('./merkle_bonsai')" src ui services scripts` | 0 lines; required only by ghost_rip.js:14, which is itself an orphan. |
| qc_node | no-constructor | `grep -rn "require('./qc_node')" src ui services scripts` | 0 lines; the live QC is clf_client to services/clf (prefilter.js:108). |
| reconstruction_pipeline | no-constructor | `grep -rn "require('./reconstruction_pipeline')" src ui services scripts` | 0 lines. |
| rip_generative_loop | no-constructor | `grep -rn "require('./rip_generative_loop')" src ui services scripts` | 0 lines. |
| spectral_graph | no-constructor | `grep -rn "require('./spectral_graph')" src ui services scripts` | 0 lines; 7 batteries under tests/ only. |
| wordpiece | not-consumed | `grep -rn "require('./wordpiece')" src ui services scripts` | 2 lines: src/gate_cohesion.js:7 and src/qc_node.js:9. Both consumers are themselves ORPHAN above. |

## 5. System Sanity

`SS = C and R and G` is **UNKNOWN**. It is not computed, and this audit does not compute it.

The only term with a producer is C: `coherence_calculus.js` returns μ and `ghost_face.js:177` binds it to the admission decision (line 284). Nothing in the repository binds that value to the name C. R and G have no producing file anywhere in `src/`, and no definition of R or G exists outside the formula. `system_sanity` / `systemSanity` has **0 hits outside `archive/`**.

What would decide it: a producer for each of C, R and G, and a line that binds them to the formula. Until then SS is UNKNOWN, not false, and no numeric stand-in is written.

## 6. Counts, with their scope

| count | scope | value |
|---|---|---|
| modules | `src/*.js`, top level | **36** |
| rows | the table above | **37** |
| WIRED | the table | **17** |
| ORPHAN | the table | **20** |
| STUB | the table | **0** |
| UNKNOWN | the table | **0** |
| `\|\| 'STM'` | `src/` | **10** (pre-registered 10) |
| `\|\| 'STM'` | `ui/` | **3** (pre-registered 3) |
| `system_sanity` or `systemSanity` | whole tree outside `archive/` | **0** (pre-registered 0) |

## 7. Negative controls

Both were run before the table was accepted. The validator is the one that printed the table.

- **NC-W1** — a WIRED row with no constructing line: REJECTED — WIRED without a constructing file:line
- **NC-W2** — an ORPHAN row with no printed search: REJECTED — ORPHAN with no printed search; ORPHAN with no printed result

## 8. Acceptance

| # | clause | measured |
|---|---|---|
| A1 | 36 modules, 37 rows, names matched both ways | PASS |
| A2 | every WIRED row cites a constructor and a consumer | PASS — 17 rows |
| A3 | every ORPHAN row prints its search and result | PASS — 20 rows |
| A4 | SS computed or declared uncomputable | PASS — UNKNOWN, with the missing input named |
| A5 | 'STM' counts match the pre-registration | PASS — 10 and 3 |
| A6 | `src/` byte-identical; verdict digest unchanged | PASS — 36 hashes, digest a4452705a497fbd3… |
| A7 | M as two rows, judged separately | PASS — live checks ORPHAN (mode off), WordNet body ORPHAN (no caller) |

Validation errors: none

---

*The table is the specialist's. The scope, statuses and controls are the PM's. Every ORPHAN claim is only as good as the search printed beside it.*
