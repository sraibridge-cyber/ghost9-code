# MAP — the address book

**Refreshed 2026-12-16 · `main` = `50066fc` · governed by R22.**

This file does not hold numbers. It holds **where each number lives**, so a reader can go and check it. A copy of a value here would drift; an address cannot.

Refresh it when a node, an edge or an address changes — not to fix a word.

---

## 1. Nodes — one job each

| node | what it holds | what it can prove |
|---|---|---|
| **the run** (`tests/`, `scripts/`) | numbers | a value, with its command, exit status and commit |
| **the tree** | bytes | the content of a file, by sha3-512 |
| **the kernel** | behaviour | what a gate did: stage, mode, reason, hash, seal |
| **the architect** (Drive, chat) | intent | what he meant, on a date — never what the tree does today |
| **Code Buff** | a second machine | reproduction, or the honest absence of it |
| **the record** (`docs/`) | pointers and decisions | that a decision was made, by whom, when |
| **`MEMORY.md`** | rules and addresses | nothing measured; it is a page of directions |
| **`AGENTS.md`** | the rules | what the project has agreed to require of itself |

## 2. Edges — who points at whom

```
architect ──intent, dated──► record
record ──address──► run ──value──► record
record ──hash──► tree
kernel ──config_hash, read_at──► tree
run ──stage entry──► kernel
Code Buff ──output, via architect──► record
MEMORY ──rules──► AGENTS
MEMORY ──pointers──► record
```

A line with no arrow is a claim with no source. A number in the record with no address is a draft.

## 3. The live numbers, and where they live

Each row is a command that can be run at that commit. Paste it, compare the output.

| number | value | address |
|---|---|---|
| regression | 19 passed, 0 failed | `node tests/regression/run.js` @ `50066fc` |
| regression, held port | fails in about 0.1 s, names the child | same command, 7766 held by a 503 listener; table in `docs/validation/ACCEPTANCE-020-2026-12-16.md` §2 |
| belt | 8 of 8 | `node tests/e2e/belt_probe.js` @ `50066fc` |
| M-gate 2×2 | 9 of 9 | `node tests/e2e/m_gate_probe.js` @ `50066fc` |
| M shapes | 6 of 6 | `node tests/e2e/m_shapes_probe.js` @ `50066fc` |
| 500-row M held | 0 of 500 | `node tests/e2e/corpus_500_probe.js` @ `50066fc` |
| corpus bytes | 500 rows, 32,429 B | `sha3-512 tests/data/corpus_round1_500.json` = `f6a44086…` |
| guard digest | `a4452705…` | printed by the belt probe |
| 441-row digest | `a4452705…` | printed by the m_gate probe, **different projection** from `489f26cd…` and `808ceee1…` |
| QC ceiling | `0.007265` | `config/clf.json`, two sets in two roles |
| operator-token race | ENOENT on rename under an 80 ms injected stall, 3 of 3 | `docs/briefs/BRIEF-021-operator-token-race.md` §1 |

## 4. The chart — decided, proposed, unknown

| thing | state | why |
|---|---|---|
| QC toxicity ceiling | **confirmed** | dev and holdout, two roles, dated approval |
| CC v4 fitted τ `0.2431` | **proposal** | fitted and confirmed on the same rows (A3) |
| nine other stored thresholds | **proposal** | no dataset named |
| lexical gate without WordNet | **UNKNOWN** | fails closed, admits nothing |
| M's three shapes | **closed** | 0 held of 500, true conflicts still held |
| QC, LM, HV on the sync path | **not exercised** | no classifier in this environment |
| startup failure at 1 in 20 suite runs | **mechanism named** | fixed temp path `src/auth.js:183-186`; reproduces under an injected stall; not fixed — BRIEF 021 written |
| harness on a silent held port | **open** | hangs; `localRequest` has no timeout; BRIEF 022 written |

## 5. What is not in this file

No value, no date of a measurement, no count. Those live at their addresses above. If this file and an address disagree, **the address is right** — this file is a signpost, and signposts go stale.

---

*Refreshed after the kernel's own rule: a claim goes to the asset that can prove it, and the record keeps the address (R22).*
