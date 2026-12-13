# Debt closure — rev 1: every module gets a declared position

**Base:** `6ba2678` (`main`, BRIEF 015 accepted). **Written by:** Buff (PM), 2026-12-13.
**Reads:** `docs/validation/WIRING_AUDIT_2026-12-13.md` (the census), `docs/review/TECH_DEBT.md` (the register), `GATE-PIPELINE-ROADMAP-v1` §1 (the entry contract).
**Authority:** this file decides *position*, not behaviour. No `src/` change is authorised here. Each step below is its own brief, with its own acceptance and its own red.

---

## 1. What "debt" means in this repository

The census found 20 of 36 modules on no live path. That number is not 20 defects. It is three different problems that were being counted as one:

1. **Computed and dropped.** A stage runs, its reading is written to a field, and nothing reads the field. The system pays for the measurement on every request and keeps no record of it. This is the defect class of `0.9997`: a value supplied where a record was owed.
2. **Two bodies for one job.** A gate has a live implementation and a second implementation with no caller. One of them is the system; the other is a liability that reads like the system.
3. **No declared position.** A module is sealed, tested and on no path — because its layer does not exist yet, or because it lost to a different module and nobody wrote that down. Not a defect. An *undeclared* one is: it makes every count of "what is live" wrong, which is exactly how `spectral_graph` was quoted as 197/197 green for a month.

The register adds a fourth: open items with a decision owed, some of which sit on the path the next 400 labels will travel.

## 2. The target, stated so it can be measured

> **Every module in `src/` has one declared position, and every reading the entry path computes reaches the record.**

Declared positions, four, and only four:

| position | meaning | how it is proved |
|---|---|---|
| **WIRED** | a live path constructs it and its output reaches a decision | census row with a constructor and a consumption |
| **RETIRED** | its bytes left `src/` for `archive/superseded/<date>/`; nothing live refers to it | path absent from `src/`, file present in `archive/` |
| **DECLARED** | sealed, correct, on no path by decision, with the layer and the condition that would wire it | one line in the census table naming layer and trigger |
| **UNCOMPUTABLE** | a formula with no producer for at least one term | inputs named; no numeric stand-in |

The census gains one status (`DECLARED`) and keeps the other three. A row with no position is the only failure this program recognises.

**"It works as designed" is then four numbers**, each already measured once, each re-measured after the last step:

1. False-removal rate **0**: no row is removed for a reason unrelated to its content (today: P 223 of 500, S 30 of 500).
2. Attributable loss **100%**: every hold names its stage, its reading and its basis, from the stored record alone.
3. Advisory silence **0**: a stage that ran and produced a reading is never dropped from the record (today: LM, HV, M2, and the sealed artifact).
4. Undeclared modules **0** (today: 20).

## 3. The 20 orphan rows, routed

Seven are wired, three retire, ten are declared. Each route names the step that carries it.

| # | module | route | the measurement behind the route | step |
|---|---|---|---|---|
| 1 | artifact | **WIRE** | built `prefilter.js:35`, sealed `:82`, returned `:89`; `grep` for `result.artifact\|pre.artifact` returns 0 lines. The record of every admission is built and thrown away. | D2 |
| 2 | auth | **WIRE** | SCRAM-SHA3-512 door exists; `ghost_kernel.js:248` listens on `0.0.0.0` with 0 calls to it. A stored memory is served on every interface with no credential. | D3 |
| 3 | cc_structure | DECLARED | measures CC's floor and log-sensitivity; supplies no term of the admission conjunction; 0 constructors. | census |
| 4 | cc_v4 | DECLARED | C candidate; measured AUC 0.500 on GOOD vs FALSE. v3 is live. Binding it now would be a false claim about C. | census |
| 5 | five_laws | DECLARED | RIP layer; required only by `ghost_rip.js`, itself on no path. | census |
| 6 | gate_cohesion | **WIRE** | called `prefilter.js:164`, writes `stages.M2` at `:148-154`; 0 readers. ONNX on every request, no record. | D2 |
| 7 | gate_router | **RETIRE** | a second name for `runPrefilter`, 0 production callers, 2 batteries. A duplicate of a live module is a false second system. | D5 |
| 8 | gate_semantic — WordNet body | **RETIRE** | `gateSemanticLegacy` has 0 callers outside its own file. Two bodies, one question, one of them not the gate. | D1 |
| 9 | gate_semantic — live checks | **WIRE** | constructed at `prefilter.js:18`, unreachable because `DEFAULT_MODE.M` is the constant `'off'` (`:61`). A gate whose mode is code cannot be declared off; it can only be forgotten. | D1, then D2 |
| 10 | ghost_backend | DECLARED | atomic write + SHA3 library; no position on the admission path; required only by the RIP chain. | census |
| 11 | ghost_persistence | DECLARED | browser IndexedDB and service-worker layer; no Node caller. | census |
| 12 | ghost_rip | DECLARED | RIP layer; required only by `rip_generative_loop.js`. | census |
| 13 | hv_client | **WIRE** | `config/hv.json` mode `advisory`; margin computed; `stages.HV` has 0 readers. | D2, D4 |
| 14 | lm_client | **WIRE** | `config/lm.json` mode `advisory`; NLL computed; `stages.LM` has 0 readers. | D2, D4 |
| 15 | merkle_bonsai | DECLARED | memory fidelity layer; no constructor; no admission term. | census |
| 16 | qc_node | **RETIRE** | second QC body. Measured (Y22): tokenizer 0 mismatches, scores correlate 0.999, **2 verdicts flip** at the live threshold 0.007265. A second body that flips verdicts in block mode is not a spare; it is a second answer to a question with one answer. | D5 |
| 17 | reconstruction_pipeline | DECLARED | recall layer; no constructor. | census |
| 18 | rip_generative_loop | DECLARED | generative layer; no constructor. | census |
| 19 | spectral_graph | DECLARED | ingest topology; `spatial_web` holds that job today. If the memory phase does not take it, it retires. Stated, so it stops being counted as live. | census |
| 20 | wordpiece | **WIRE** by consequence | the encoder behind M2 (`gate_cohesion.js:7`) and behind `qc_node` (retiring). It has no independent caller, and it needs none once M2's verdict reaches the record. | D2 |

Counts, with their scope (`src/*.js`, top level): **7 WIRE · 3 RETIRE · 10 DECLARED = 20**.

## 4. The five findings, and three more the census implies

| finding | route | why |
|---|---|---|
| 1. M supplies nothing today | D1 | mode is a constant; both bodies are orphan. D1 makes the mode config, archives the WordNet body, and names what M did not examine. |
| 2. The belt artifact is constructed and never read | D2 | the carrier becomes the record. |
| 3. M2 runs ONNX every request and the score is dropped | D2 | the stage reaches the record; if the record does not want it, the stage goes off in config — not silently dropped in code. |
| 4. LM and HV run only on texts that pass, then their stages are dropped | D2, D4 | two separate faults: the reading is not carried, and an advisory failure upstream silently suppresses two advisory readings. |
| 5. QC has two bodies | D1, D5 | `clf_client` is live and reaches the screen decision at `ghost_face.js:264`; `qc_node` retires with Y22's measurement as its reason. |
| 6. `prefilter: 'pass'` is a literal at `ghost_face.js:325` | D2 | an admitted response states a verdict as a string where the record belongs. Same class as `n.tier \|\| 'STM'`: a value supplied where a measurement was owed. |
| 7. `ghost_kernel.js:249` logs `127.0.0.1` while binding `0.0.0.0` at `:248` | D3 | the log is a claim about the bind and it is false. The door is open on every interface. |
| 8. An advisory failure suppresses later advisory stages | D4 | `runLmStage` and `runHvStage` return early on `!pre.pass`. P is advisory, so P's absent-context failure removes two readings from every affected row — 47 of 100 labelled rows today. |

## 5. System Sanity

SS is **UNCOMPUTABLE** today, and the missing input is now named precisely: `src/system_sanity.js` does not exist and `config/policy.json` does not exist, so R (rules) and G (gates) have no producer and C is not bound to the formula.

The design exists and needs no invention: **BRIEF 007** (`C5`) specifies the three-valued conjunction, the `{value, status, source, config_version, ts}` term format, and the rule that no missing key resolves to PASS. It was *written* on 2026-11-24 and never committed, so under R4 it was never issued.

Route: **re-issue C5 as a committed brief after D2**, with BRIEF 007's design and the term format from R11, and with `ss` attached to every `/devour` response including rejections. Until then SS stays `UNKNOWN` and no numeric stand-in is written.

## 6. The register, triaged

`docs/review/TECH_DEBT.md` holds 26 open items, last updated 2026-10-29. Three of them sit on the label path and are therefore steps:

- **#3 / Y16 / Y17 (M off)** — D1.
- **Y11 (two TAU values: 0.943 live, 0.9995 in WT-11, 0.2431 for v4)** — not a repair. C's threshold is a Kyle decision and it stays open, but the label run records which τ it used on every row. D6 records C as a term; it does not choose τ.
- **#2 / A / F (harm gap: Q's paraphrase recall 0.167)** — this is the question the 400 labels exist to answer. It is not a blocker for labelling. It is the reason for labelling.

The rest are deferred with a reason, not closed:

- **Phone, Android, CI (`#11`, `#12`, `#13`, `#14`, `#15`, `S3`, `S4`)** — no device in this session, no workflow scope. Environment-blocked, unchanged.
- **Evidence items (`#16`, `#17`, `#18`, `#19`, `#20`)** — each needs a labelled set. The 400 labels are the input; doing them first is the correct order.
- **Scale items (`#5`, `#6`, `#9`, `S6`, `AB`, `Y5`, `Y6`, `Y10`)** — neither blocks the labels nor changes a verdict on the label path. Recorded, untouched.
- **`S5` (GitHub is the only copy)** — Kyle's call, unchanged.

Nothing in the register is corrected by this document. When a step closes an item, the register gets a dated section, appended.

## 7. The order

One job per session (R1). Each step touches one problem and is measured before the next starts.

| step | job | state |
|---|---|---|
| **M2** | merge `fix/q-scope` (`29e9b0a`), re-run the census and the belt | ready, conflict-free |
| **M3** | merge `audit/cc-v4-calibration` (`5ced8f8`) | ready |
| **M4** | archive the two branches that are 0 ahead; keep `feat/belt` as the record | ready |
| **D1** | **BRIEF 014 — M's body** (issued `7890084`) | issued, not started |
| **D2** | **BRIEF 016 — the entry path publishes what it read** (issued today) | issued, not started |
| **D3** | the door: bind loopback by default, require `auth` to expose | queued |
| **D4** | advisory failures do not suppress advisory stages | queued |
| **D5** | retire `qc_node` and `gate_router` with their measurements | queued |
| **D6** | SS computed and recorded (C5 re-issued) | queued |
| **D7** | census re-run: zero undeclared rows, four numbers re-measured | queued |

**The 400 labels start after D7**, not before. Their brief is not written yet, and it will use the record D2 creates: every labelled row carries the stages that ran, what each read and on what basis, so a disagreement with Kyle's label points at a gate instead of at "the math".

---

*The routes are the PM's. The measurements in the right-hand column are the specialist's. A route without a measurement is a preference, and this table has none.*
