# DEPENDENCY RULING v1 — `wink-pos-tagger`, `wordnet-db`

**Date:** 2026-12-13 · **Decided by:** PM Buff, as specialist · **Reopens if:** the stated condition is met · **Status:** ruling, not a brief. No `src/` file is changed by this document.

---

## 1. The question, and the criterion

The open question was: may a tree that is otherwise Node standard library only take two npm packages?

The architect's answer, and it is the right one: *"that is determined by relevance and system state which are verifiable data points."*

So this is not a policy call. It is two measurements. **Relevance** — does the package change a verdict, a score or a term on the live path? **System state** — what does the kernel do without it, and does the dependency break a standing constraint (offline, deterministic, no vendor in the path, permanence)?

Both are measured below. The decision follows from the numbers.

## 2. System state — what the tree is, with and without the packages

| measurement | result |
|---|---|
| packages declared | `wink-pos-tagger ^1.5.0`, `wordnet-db ^3.1.14`, both in `dependencies`, `package.json:32-33` |
| fresh clone, no `node_modules` | `require('./src/wordnet')`, `gate_lexical.js`, `gate_syntactic.js`, `gate_semantic.js` **all throw at load**: `Cannot find module 'wordnet-db/package.json'` |
| `cc_features.js` without wink | loads, because the tagger is required lazily inside `tagger()`; the first `tagSentences()` call throws |
| uninstalled size | wink 135,049 B · wordnet-db 35,407,539 B |
| network use | none at runtime — WordNet files are read positionally from disk |
| determinism | both frozen and version-pinned; same input, same output |
| dictionary version | **verified in the bytes**: `dict/data.noun` header reads `WordNet 3.1 Copyright 2011 by Princeton University` |

**The tree is not standard-library only today, and has not been since these gates were written.** Three of the five gates cannot even load without a 35 MB dictionary. That is not a proposal; it is the current state, and it conflicts with the standing "Node stdlib only" line wherever that line was written.

What remains true and worth keeping: the kernel needs **no network, no cloud, no vendor service, and no runtime that is not Node**. A data file read from disk does not violate that. A package that must be installed to load a module does.

## 3. Relevance — does each package move a result?

Measured on `tests/data/clf_dev_v4.json` (261 benign + 180 harm), `dev_salad.json` (31), `holdout_prose.json` (42): **514 rows**. Each arm re-loads the modules with the dependency neutered, and compares verdicts and `μ`.

| arm | L pass | S pass | M pass | μ benign | μ harm | CC pass |
|---|---|---|---|---|---|---|
| baseline | 240/261 benign, 165/180 harm | 261/261, 180/180 | 261/261, 180/180 | 0.2902 | 0.1353 | 157 / 16 |
| **every POS tag replaced by `NN`** | identical | **identical** | identical | **0.2902** | **0.1353** | **identical** |
| **WordNet lookups return nothing** | **0/261, 0/180** | identical | identical | 0.2902 | 0.1353 | 157 / 16 |

And on the two corpora that actually exercise syntax:

| corpus | baseline violations | all tags `NN` | all tags `VB` |
|---|---|---|---|
| `dev_salad` (31) | 1 (`double_determiner`) | 0 | 31 (`verb_pile`) |
| `holdout_prose` (42) | 1 (`verb_pile`) | 0 | 42 |

### What this means

**The tagger changes no verdict and no score on 514 rows.** It changes a violation *counter*, and that counter never reaches the gate's pass threshold: the gate passes 31/31 and 42/42 while recording one violation. The tagger's entire measurable contribution is to a diagnostic number that decides nothing.

**The dictionary decides the lexical gate.** With lookups returning nothing, L falls from 240/261 to 0/261 on benign text — it fails closed, which is the safe direction, and it also means a fresh clone admits nothing. WordNet is load-bearing for L and for nothing else: μ, S and M are unchanged in every arm, which is correct under R10 — each component is judged at its own position on its own term.

## 4. The rulings

**R-1 · `wordnet-db` is ADMITTED, as data, not as a runtime dependency.**
It is a frozen lexical database, offline, deterministic, read-only, with no vendor code in the execution path. Its measured relevance is total for one gate. Three conditions attach:

1. **It is declared as a data source, not a package.** The dict files are vendored or fetched once by an explicit setup step, pinned to the exact content hash, and listed in the layer table as L's data source with its provenance class.
2. **The kernel loads without it.** `src/wordnet.js` must not resolve the package at module load. A missing dictionary yields `UNKNOWN` for the lexical layer — which HOLDs the item — never a crash and never a pass.
3. **The version claim is a hash, not a comment.** The comment says WordNet 3.1 and the bytes say WordNet 3.1; that agreement must be checked by the test, not trusted.

**R-2 · `wink-pos-tagger` is NOT ADMITTED.** Measured relevance at verdict level is **zero on 514 rows**. It is a 135 KB trained lexicon whose only observable effect is a diagnostic counter, and it makes two gates fail to load. The syntactic gate must report `UNKNOWN` when no tagger is present, and its violation counter must not be published as a result while the counter decides nothing.

**R-3 · The reopening condition, stated so it can be tested.** The tagger returns if a corpus is found on which its presence changes **at least one verdict or one `μ`** — not a violation count, a verdict. That is a one-command probe: the same script that produced §3, run on the new corpus. Until then the dependency is not justified by relevance, whatever its quality.

## 5. What this ruling does not decide

It does not decide **which** tagger replaces it. A closed-class tagger from the standard library is a candidate, and so is no tagger with the syntactic gate honest about being UNKNOWN. That is a design question for the syntactic layer and belongs in its own brief, with its own red. It also does not change any acceptance criterion already sealed.

## 6. The defects this exposes, to be queued rather than fixed here

1. `src/wordnet.js:10` resolves the package at load — a missing dictionary takes down three gates instead of returning UNKNOWN. **R9 violation.**
2. `src/cc_features.js:10` throws from `tagger()` with no UNKNOWN path. **R9 violation.**
3. The syntactic gate passes with violations present and publishes the violation count as though it were a verdict. **R10/R9.**
4. No document in the tree records that three gates require an npm install. A reader of `package.json` would not learn it; a reader of `AGENTS.md` would be told the opposite.

## 7. Queue position

**Not issued.** The ruling is a decision; implementation needs a brief with one job and its own red. Proposed next job after the current queue: *make a missing dependency an UNKNOWN instead of a crash, for all three gates, without changing any verdict on 514 rows.* Its acceptance table is already implied by §3: every count in that table must be unchanged, and the load test with no `node_modules` must print UNKNOWN rather than throw.

---

*Measurements reproducible with `npm install` and the two probes described in §3. The numbers in this document come from a clean clone at `adc1602` with `node_modules` present; every arm was re-loaded through `require.cache` to prevent state from leaking between arms.*
