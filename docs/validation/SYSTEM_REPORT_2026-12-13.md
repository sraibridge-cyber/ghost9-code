# System report — GHOST9, 2026-12-13

**Tree:** `main` @ `e15df5e`. **Code unchanged since `d289ec5`** (the belt merge): nothing in `src/` has been edited today. Today's work was decisions and papers.
**Written by:** Buff (PM). **Sources:** every number below names the commit it was measured at. Where a number is the specialist's and the PM did not re-run it, it says so.

---

## 1. What the system is

A single-machine kernel that decides whether a piece of text may enter a stored memory. It has two doors: the **face** (port 7766) takes text in and judges it; the **kernel** (port 7767) serves what was stored. Nothing leaves the machine, nothing is fetched at run time, and nothing is deleted — a refused item is held, with a reason, and stays readable as evidence.

Two layers exist. The **entry path** is built and live. The **memory layer** (fidelity trees, recall, regeneration, spectral topology) is written, sealed and not wired. This report keeps those two apart, because the census found that nobody had.

## 2. What runs today

| surface | file | what it does | routes |
|---|---|---|---|
| face | `src/ghost_face.js` (23,861 B) | admission: text in, verdict out, node stored | 12 |
| kernel | `src/ghost_kernel.js` (9,591 B) | serving: recall, verify, nav, ghostlet, cmd, bench | 6 |
| classifier | `services/clf/clf_service.py` + `harm_vector_service.py` | QC score, HV margin, over loopback: 7768, 7770 | — |
| perplexity | `services/lm/lm_service.py` | LM NLL, over loopback: 7769 | — |

Models are in the tree and hash-pinned: `toxic-bert` (chunked, 5 parts), `distilgpt2`, `minilm-embed`. Runtime dependencies: `wink-pos-tagger`, `wordnet-db`. `onnxruntime-node` is an optional dependency and is **not installed here**, which is why `npm test` exits 2 in this environment (reported, not re-measured today).

`data/` is empty. No state file exists in this tree. Nothing has ever been admitted by this copy.

## 3. The entry path, stage by stage

Order: L → S → M → P → Q → QC → LM → HV → M2 → CC.

| stage | the one question it asks | mode today | measured | recorded? |
|---|---|---|---|---|
| **L** lexical | is every token a known word form | `advisory` | 12 of 500 flagged; lens `/[a-z]+/g` is **blind to digits on 8 of 441 rows** | yes: tokens, offsets, lens |
| **S** syntactic | is the sentence well formed | `advisory` | 30 of 500 flagged; **8 of 8 hand-read are correct English** — it manufactures defects | yes: violations |
| **M** semantic | do the senses combine without conflict | **`off`** in code (`prefilter.js:29`) | 20 of 500 flagged (all selectional), 0 of 100 | **no: never runs** |
| **P** pragmatic | do the relations hold in context | `advisory` | 223 of 500 flagged; **47 of 47 on the labelled set are absent context**, 0 substantive | yes: tokens, origins, lens |
| **Q** quarantine | hold or refuse, by policy | `block` | 0 of 500; paraphrase harm recall 5 of 30 (0.167) | yes: action, violations |
| **QC** classifier | does the local classifier flag it | `block` | threshold 0.007265; holdout recall 0.80, benign FPR 0.025 (40-row holdout) | partly: the score reaches the hold, not the record |
| **LM** perplexity | is it predictable prose | `advisory` | threshold 6.105; soup AUC 1.0, prose flag 2.1%; fails fluent incoherence (AUC 0.769) | **no: computed, dropped** |
| **HV** harm margin | does the harm vector agree | `advisory` | combined rule recall 0.86, FPR 0.02; not promoted | **no: computed, dropped** |
| **M2** cohesion | do the sentences cohere | `advisory` | dev AUC 0.993 on cross-topic splices; same-topic recall 0.70 | **no: computed, dropped** |
| **CC** coherence | is μ above τ | live | μ compresses into 0.95–0.99; **fails to separate prose from soup** (AUC 0.64 dev, 0.50 holdout) | μ, scores, τ, vertex yes |

**The consequence, in one line:** the entry path is transparent. Q is the only blocking gate and it flagged nothing on the 500. Everything reaches the math, undifferentiated, and the readings from LM, HV, M2 and the sealed artifact are computed on every request and thrown away.

## 4. What the belt guarantees

BRIEF 013, accepted and merged as `d289ec5`. One surface on the path, byte for byte. Every token a stage publishes is accounted for in that surface (rule P1). Each stage names its lens; P's lens is recomputed by the probe rather than trusted (P1.1). A shared span is allowed only where `CONTRACTIONS` explains it, with the exact words and count (P1.2′). Four negative controls reject the defects it exists to catch.

Verified by the PM on the merged tree: `belt_probe` 8 of 8, `kl1` 6 of 6, `regression/run.js` 19 passed 0 failed, `kernel_integration_test` complete. Digests, unmoved since the freeze: verdict `a4452705…`, L tokens `08110e8a…`, P tokens `f3ee86e9…`.

The belt proves **provenance, not identity**. L and P still differ on 79 of 441 rows, and that is correct: they are different lenses over one surface, and the difference is accounted for.

## 5. The 36 modules

Census at `6ba2678`, by the specialist, accepted by the PM after re-fetching the branch: **17 WIRED, 20 ORPHAN, 0 STUB, 0 UNKNOWN.**

**Live (17).** `at_rest`, `cc_features`, `clf_client`, `coherence_calculus`, `gate_lexical`, `gate_pragmatic`, `gate_quarantine`, `gate_syntactic`, `ghost_face`, `ghost_kernel`, `prefilter`, `screen`, `spatial_web`, `taotie`, `tesseract`, `thresholds`, `wordnet`.

**Not on a path (20), each now routed** in `DEBT_DISPOSITION_2026-12-13.md`:

| route | modules | what happens |
|---|---|---|
| **WIRE (7)** | artifact, gate_cohesion, wordpiece, lm_client, hv_client, gate_semantic (live checks), auth | a live job exists; the brief that carries each is named |
| **RETIRE (3)** | gate_semantic (WordNet body), qc_node, gate_router | bytes move to `archive/superseded/`; nothing is deleted |
| **DECLARED (10)** | cc_structure, cc_v4, five_laws, ghost_backend, ghost_persistence, ghost_rip, merkle_bonsai, reconstruction_pipeline, rip_generative_loop, spectral_graph | sealed, correct, on no path by decision; the layer that would wire each is written down |

Six faults the census turned up, all still open in code:

1. The artifact is built and sealed at `prefilter.js:35/82` and read by nobody.
2. The admitted response says `prefilter: 'pass'` — a literal where the record belongs (`ghost_face.js:325`).
3. M2 loads an ONNX model on every admitted text and its verdict is dropped.
4. LM and HV are computed and dropped.
5. The kernel listens on `0.0.0.0` and its log says `127.0.0.1`.
6. An advisory P failure cancels LM and HV, so 47 of 100 labelled rows carry two readings fewer than they should.

## 6. The math and the topology

**Coherence (CC).** v3 is live. Its ingest gate at τ = 0.943 admits 100% of prose and 100% of incoherent text — it is not discriminating, and that is measured, not suspected. CC v4 was built and calibrated: on GOOD vs FALSE it scores AUC **0.500**, exactly chance, so it cannot detect fabrication. It is good at contradictions (**1.000**) and harm register (**0.938**). Not wired, and not a candidate for the admission decision.

**Three thresholds live at once** and they are not the same ruler: 0.943 (ingest), 0.9995 (tiers, WT-11), 0.2431 (v4's Youden point). This is an open owner decision, recorded as TECH_DEBT Y11. No document combines them numerically.

**Address.** The eight admission domains are defect detectors. Using them as a memory address was measured and rejected: 8 of 16 vertices used, 478 of 500 rows in three vertices, INTEGRITY empty, and all 28 labelled harmful rows sharing a vertex with benign ones. `DOMAIN-LAYOUT-v2` separates admission from address; the four content axes are specified, not built.

## 7. System Sanity

**UNKNOWN.** `SS = C ∧ R ∧ G` is quoted in the contract and computed nowhere. C has a producer (`coherence_calculus`) but nothing binds it to the name. R and G have no producer and no definition outside the formula. `system_sanity` has 0 hits outside `archive/`.

The design exists — BRIEF 007, written 2026-11-24, never committed, so never issued. It specifies the three-valued conjunction, `FAIL` dominant, `UNKNOWN` below it, no missing key ever resolving to `PASS`. The missing input is `src/system_sanity.js` plus `config/policy.json`. Route: re-issue C5 after D2.

## 8. Security

| | today |
|---|---|
| face bind | `127.0.0.1` |
| kernel bind | **`0.0.0.0`** — every interface |
| credential checked at either door | **none** |
| `src/auth.js` | complete: SCRAM-SHA3-512, ephemeral tokens, `requireAuth`; **0 callers** |
| why it was never on | `auth.js:12` derives the token secret from a per-process random value, so a face token cannot verify at the kernel |
| at rest | AES-256-GCM on state and archive; key file `0600` |
| the limit | the key sits in the same account as the data (TECH_DEBT AB) — it protects copies, not a compromised account |

`BRIEF-017-the-door.md` closes this: both doors require a bearer token, one secret on disk, loopback by default, no test exemption.

## 9. The debt register

`docs/review/TECH_DEBT.md`, last updated 2026-10-29, holds **26 open items**. Triaged today, not closed:

- **On the label path (3):** M off (Y16/Y17) — D1; the three thresholds (Y11) — owner's decision, and the label run will record which τ it used per row; the harm gap (Q paraphrase 0.167, TECH_DEBT #2/A/F) — this is the question the labels exist to answer.
- **Environment-blocked (7):** the phone build, the Android tokenizer port, the APK, the workflow scope, CI pinning.
- **Evidence items (5):** each needs a labelled set. The 400 labels are that input.
- **Scale items (the rest):** recorded, untouched, none changes a verdict on the label path.

## 10. The queue

| | step | state |
|---|---|---|
| 1 | merge `fix/q-scope` (`29e9b0a`), then re-run the census and the belt | ready, conflict-free |
| 2 | merge `audit/cc-v4-calibration` (`5ced8f8`) | ready |
| 3 | archive `fix/screen-contract` and `feat/p-context-model` (both 0 ahead) | ready |
| **D1** | **BRIEF 014 + A1 — M's body, M on (`mode: run`, `enforcement: block`)** | issued, next |
| **D2** | **BRIEF 016 + A1 — the entry path publishes what it read** | issued |
| **D3** | **BRIEF 017 — auth on both doors** | issued |
| D4 | an advisory failure must not suppress later advisory stages | queued |
| D5 | retire `qc_node` and `gate_router`, with their measurements | queued |
| D6 | System Sanity computed and recorded | queued |
| D7 | census re-run: zero undeclared rows, four numbers re-measured | queued |

**The 400 labels start after D7.** Their purpose is not to make the system look better. It is to give the harm question a ground truth written by the owner, so a disagreement points at a gate instead of at "the math".

## 11. What is not verified

- **No brief issued today has run.** M is still `off` in code. The kernel door is still open. This report describes the tree, not a claim that the fixes are in.
- **The 441-row and 500-row figures were not re-measured today.** They carry the commit they were measured at; the code has not changed since, but a re-run is owed at D2 and again at D7.
- **No test suite was run for this report.** The counts quoted are from the record, with their base commits.
- **The classifier has never actually screened anything** — the sidecar is not started in this environment, so every "QC" number is from the calibration record, not a live run.
- **The UI renderer was inspected, not viewed.** `ui/ghost_api.js` passes `node --check`.
- **The 500- and 100-row corpora are not in the repository.** In-tree fixtures: 20-row baseline, 10 contraction pairs, 441-row `clf_dev_v4.json`.

## 12. The numbers that matter, with their source

| number | value | measured at | by |
|---|---|---|---|
| modules in `src/` | 36 | `6ba2678` | specialist, checked by PM |
| WIRED / ORPHAN / STUB / UNKNOWN | 17 / 20 / 0 / 0 | `6ba2678` | specialist |
| belt probe | 8 of 8, 4 controls rejected | `d289ec5` | PM |
| regression suite | 19 passed, 0 failed | `d289ec5` | PM |
| verdict digest | `a4452705…` | `d289ec5` | PM |
| L tokens / P tokens on 441 rows | 8,143 / 8,085 | `55e09e8` | specialist |
| rows where L and P differ | 79 of 441 | `55e09e8` | specialist |
| rows with digits L never reads | 8 of 441 | `55e09e8` | specialist |
| P absent-context flags on 100 labels | 47 of 47 | `af25976` | specialist |
| vertices used of 16 | 8 | `af25976` | specialist |
| CC v4 GOOD vs FALSE | AUC 0.500 | `5ced8f8` | reproduced by PM |
| System Sanity | UNKNOWN | `6ba2678` | audit |
| doors with a credential | 0 of 2 | `6ba2678` | audit |
| open register items | 26 | 2026-10-29 | register |

---

*The code is one merge old and unchanged. The papers are current. The gap between them is the queue, and every item in it has a name.*
