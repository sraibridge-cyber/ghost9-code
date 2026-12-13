# MEMORY — the permanent project knowledge

**Read this first in every session. Then `docs/STATE.md`. Then the brief.**
Written 2026-12-13, at `main` = the commit that adds this page. Repository: `sraibridge-cyber/ghost9-code`. Owner: **Kyle S. Whitlock**, CSS Labs. He is the architect; he sets policy, thresholds by signature, and scope. Nothing here overrides him.

---

## 1. What this system is

A sovereign admission kernel for text. Content passes a chain of gates, each of which measures something and returns a verdict. A **Coherence Calculus** score `μ` combines domain scores by a weighted geometric mean; **System Sanity** `SS = C ∧ R ∧ G`; memory is the end of the chain, not a stage. Node standard library only. No cloud in the path. Nothing is deleted — withheld content is archived.

**His design, in one line:** a threshold belongs to a layer, and every layer is configured once and measured honestly.

---

## 2. The verdict rule (the most important thing here)

- **A veto is any path that can change a verdict without a number comparison.** Humans and models do not veto. A waiver that lets something through is a veto too, with the opposite sign.
- **Two kinds of bound, one comparison.** *Admission* — must at least reach: `μ ≥ τ_min`. *Gatekeeper* — must never exceed: `μ ≤ τ_max`. Both are thresholds. Both are arithmetic.
- **A band** is a floor and a ceiling on the same gate. Some gates need it: too little context and pragmatics cannot decide; too much and an instruction reads as content.
- **A gate with no measured bound cannot block.** It reports `UNKNOWN`, and `UNKNOWN` holds the item.
- **A bound must be seen twice.** Every empirical bound carries `replication` and `reproduced ∈ {yes, no, unexplained}`. `no` is not a bound; `unexplained` is UNKNOWN and holds. A τ fitted and confirmed on the same rows is a **proposal** and may not judge (`LAYER-TAU-v1-Addendum-A3`).
- **A bound is checked where it decides.** Each row carries `config_path`, `config_hash`, `read_at`, and the hash comes from the same act of reading as the value. A file that changed under a verdict is a finding, not a refresh (`A4`).
- **Nothing is confirmed by who said it** (R21). The architect's documents are direction, not fact; a teammate's report is a claim; my own sentence is a hypothesis until checked. A confirmation names its method, or it is `UNKNOWN`.
- **Three-valued**: a layer that ran and passed is PASS, ran and failed is FAIL, could not be evaluated is UNKNOWN. UNKNOWN propagates through the conjunction and is never success.
- **The chain**: `SS_n = SS_{n-1} ∧ bounds_n(μ_n)`. An item that reaches the end **is** memory. One UNKNOWN holds it at the named link.

## 3. Who fills what (his rule, verbatim)

> *"threshold is the only variable determined empirically, while all other variables of the formula are populated by the system or the lead"*

| class | fields | who | must carry |
|---|---|---|---|
| **empirical** | the bounds only | a measurement | dataset, rows, method, sealed/spent, date, **replication, reproduced, config_hash, read_at** |
| **system** | every term `sᵢ` | the running system | seven fields: inputs, transformation, direction, edges, saturation, missing status, producer |
| **lead** | weights, floors, targets | the architect | date and a rationale; **never** a dataset |

`μ` is **calculated** and never stored as an input. A stored `μ` is a calculated value pretending to be a measurement.

**Two numbers share the name τ.** `tau` is fitted and judges. `target` is the architect's bar and judges nothing. `0.943` is the first; `0.9995` in WT-11 is the second.

## 4. The measurable state of the tree

- **36 modules** in `src/`: **17 WIRED, 20 ORPHAN, 0 STUB, 0 UNKNOWN** (census `6ba2678`). Orphans are routed: 7 WIRE, 3 RETIRE, 10 DECLARED.
- **Ten stored threshold values**, 12 uses, **3 literals in `src/`** (`0.9430`, `0.943`, `0.95`), **1 derived** (`TAU * 0.95`), **2 copies in `ui/`**, **1 fabricated default** (`mu = 0.943` at `merkle_bonsai.js:35,119`).
- **Every stored threshold is a floor.** One ceiling exists on the path and it blocks: the toxicity gate at `prefilter.js:115`, `score >= CLF.threshold` = `0.007265`, calibrated v2 (dev FPR 0.8%, holdout recall 0.80 of 40), approved 2026-10-29. **`config/clf.json` is the best-documented number in the tree** and the only one confirmed on two sets — the model every gate owes.
- **Other attempts at the same direction:** a fluency ceiling at `prefilter.js:209` (`nll >= threshold`, advisory); a structural ceiling at `cc_structure.js:56` (`maxObserved <= maxShare`, 0.5) — off the path, module is a DECLARED orphan; a deny list in `gate_quarantine.js` — a boolean, not a ceiling.
- **CC v4 does not detect fabrication**: AUC `0.500` on GOOD vs FALSE, exactly chance; `1.000` against contradiction; `0.938` against injection. Its fitted τ = 0.2431 admits 3 of 4 fabricated rows — and under A3 it is a **proposal**, not a gate.
- **Hierarchy equivalence holds** to `1.76e-15` between nested and flat aggregation on real text.
- **500-row reading, 2026-12-13** (`corpus_round1_500.json`, 500 rows, sha3 `f6a44086…`): M held **4**, all false blocks (ids 62, 412, 414, 419); after BRIEF 019, **0 held of 500**. Stages L,S,M,P,Q only. The A1 prediction of 20 came from a pre-014 tree; 4 was the measured count. **014 and 019 are accepted** (`ACCEPTANCE-019-2026-12-13`).
- **Dependencies, measured 2026-12-13.** `wordnet-db` is load-bearing: without it the lexical gate passes `0/441` where it passed `240/261` and `165/180`. `wink-pos-tagger` moves **no verdict and no `μ` on 514 rows**; it only moves a violation counter that never reaches a threshold. Ruling: WordNet admitted as pinned data with an UNKNOWN path; wink not admitted. See `DEPENDENCY-RULING-v1`.
- **Defects still unrepaired:** the human waiver at `ghost_face.js:255-260` writes `pass: true`; `mu = 0.943`; the zero-weight guard at `coherence_calculus.js:190` that collapses `μ` for a score carrying no weight; LM/HV readings dropped on `!pre.pass` (47 of 100 rows); `|| 'STM'` 10 in `src/`, 3 in `ui/`.

## 5. Where things live

| path | what it is |
|---|---|
| `docs/MEMORY.md` | this page |
| `docs/STATE.md` | live state, queue, next actions |
| `docs/STATE-HISTORY.md` | dated revisions 7–20, append-only |
| `docs/architecture/` | `LAYER-TAU-v1` + A1 + A2 + **A3 (replication)** + **A4 (checked where it decides)**, `VARIABLE-DETERMINATION-v1`, `DESIGN-LESSONS-v1`, `MATH-VETO-v1` + A1 + A2, `DEPENDENCY-RULING-v1` |
| `docs/briefs/` | BRIEF 013–020 and their addenda; issued means committed with a hash in the queue |
| `docs/validation/` | the census, the debt disposition, the reports, the ceiling audit, `VERIFICATION-014-016-017-2026-12-13`, `ACCEPTANCE-019-2026-12-13` |
| `AGENTS.md` | the rules: **R1–R21**. Read §9–§12 before writing a record |
| `files/drive/` | the architect's four CC/SS documents, hashed |

## 6. The queue, in order

D1 (014 + A1 + A2 + A3 + A4) and BRIEF 019 are **accepted**; D2 (016) and D3 (017) accepted. Next: **BRIEF 020 A1** (the harness reports a dead child instead of a timeout) → L1 (018, layer table phase 1, now carrying `replication`, `reproduced`, `config_hash`, `read_at`) → D4–D7 → the 400 labels. **Nothing reorders this for convenience.** Each is one session with its own red.
Queued, not issued: (a) missing dependency becomes UNKNOWN, not a load crash, for L, S and M (`DEPENDENCY-RULING-v1` §7); (b) name the two 441-row digests so they cannot be compared by mistake (`VERIFICATION` F1).

## 7. The traps — things that look true and are not

1. **`0.9430` is not a measurement.** It is a τ used as an illustration in the architect's configuration guide, promoted to a pass boundary in code.
2. **`mu = 0.943` is not a default, it is a vote.** Missing evidence becomes a passing number.
3. **`prefilter: 'pass'` is a string, not a reading.** Removed by 016.
4. **The kernel log at `ghost_kernel.js:249` claims `127.0.0.1` while the bind at `:248` is `0.0.0.0`.** Fixed by 017: the default is loopback and the log names the bound address.
5. **An advisory gate can still delete evidence.** LM and HV never run when P blocks, 47 of 100 rows.
6. **A green suite proves nothing without a red history** (R12.1).
7. **A zero from a search is a fact about the search** (R13).
8. **A test outside the repository is not evidence.** 891 tests once "existed" only in a chat.
9. **"Stdlib only" is not the state of the tree.** Three gates cannot load without a 35 MB npm dictionary. See `DEPENDENCY-RULING-v1`.
10. **A dead server is reported as a timeout.** Hold port 7766 and the suite waits 8 s, then says `timed out` — never `address in use`. Deterministic on two machines. The 3-of-5 timing failure did not reproduce for either agent afterwards: **unexplained**, not a rule (`BRIEF-020-Addendum-A1`).
11. **One sighting is not a rule** (R19). Three claims fell over in one day because each was one look: a ceiling, a corpus, a race.
12. **A document is not proof.** His guide said `0.9430` as an illustration; the code made it a gate. Reading what he wrote is not the same as checking what the tree does (R21).

## 8. How to start a session

1. `git ls-remote origin main` and fetch. A claim about the tree without a fetch is a rumour.
2. Read this page, then `docs/STATE.md`, then the brief.
3. State the one job. One job per session.
4. Write the expected table before the run.
5. **Run the red once before issuing the brief** (R19.1). A red that already passes is not a red.
6. Red first. Then the change. Then the measured table.
7. Report numbers with their commit, and name the stages the run exercised.
8. **Check every number where it decides** (R21.2), and name how you checked it (R21.1).

---

*The policy, the documents and the thresholds are the architect's — as direction, to be verified. The measurements, the designs and the rules are the specialist's. The record wins over both recollections.*
