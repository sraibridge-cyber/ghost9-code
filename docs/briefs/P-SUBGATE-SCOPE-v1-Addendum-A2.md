# P sub-gate scope — Addendum A2: adaptive graphs, learning derived and checkable

**Amends:** `P-SUBGATE-SCOPE-v1` and Addendum A1. Append-only; nothing above is rewritten.
**Issued by:** Buff (PM) · 2026-12-04 · at the architect's direction: *each store should be adaptive graphing*, and *learned should be mathematically verifiable, not trust-me black box*.

## A2.1 — The line is drawn at opacity, not at learning

The structure of graph memory is taken: nodes, typed edges, topology that changes with the conversation, retrieval by traversal rather than scan.

**Learning is permitted. A black box is not.** A weight is admissible only if a person with the log and a calculator can arrive at the same number and the same verdict. What is barred is a parameter whose value exists only inside a process — trained out of band, remembered in a binary, believed because it usually works. That is the actual defect in the systems this borrows from, and it is separable from the idea of learning itself.

*adaptive* means the topology responds to input. *learned* means a number in the graph is a function of the log. Neither means "fitted, and hope".

## A2.2 — One graph per gate, never one overall

A1's one-writer rule survives as graph ownership:

| Gate | Graph | Nodes | Edges |
|---|---|---|---|
| **P-REF** | reference | entity | `alias` (mention → entity), `same_as`, attribute `number` |
| **P-EXI** | existence | entity id + standing roots (sun, moon…) | `introduced_at` (turn) |
| **P-PRED** | assertion | entity, value | `asserts` (entity → value, polarity, turn) |
| **P-ORD** | event | event | `before` / `after`, attribute `tense` |
| **P-DIS** | segment | segment | `supports` / `contrasts` / `elaborates` |
| **P-Primary** | routing | verdict | `decided_by` (verdict → sub-gate) |

No global graph. A shared one would rebuild the blanket with better plumbing: every gate reading facts another gate derived.

## A2.3 — Five topology operations, and supersession keeps everything

`addNode` · `addEdge` · `bindAlias` (P-REF only) · `supersede` · `touch`.

**`supersede` marks, never deletes.** The older edge keeps its bytes and gains `superseded_at`. Nothing is removed — the house rule applied to topology.

**Salience is a pure function of turn distance**, `f(current_turn − last_touched)`, capped and monotonic: not a clock, not a random walk, not a decay accumulator. Same graph, same turn, same salience; a disagreement is a bug, not noise.

## A2.4 — The verifiability standard: four requirements per learned number

1. **Closed form.** The rule is an equation written in the repo. No procedure described only in prose, no "the model works it out".
2. **Recomputable from the log.** The append-only turn log is the source of truth and the graph is a cache. **Delete the graph, replay the log, get identical integers.** If that fails, the number was never learned, it was remembered.
3. **Integer arithmetic, fixed order.** Weights are integer pairs `num / den`, summed in sorted-id order. No float accumulation, no summation-order hazard, nothing that differs between two machines. Every ratio is checkable by hand.
4. **Invariant plus differential test.** Each learned quantity states an invariant and ships a test that the incremental update equals a batch recount on every fixture. Divergence is a defect in the learner, not in the test.

## A2.5 — What each gate may learn, with the formula

| Gate | Learned quantity | Formula | Invariant |
|---|---|---|---|
| **P-REF** | bind ratio | `num = alias_count(pronoun → entity)`, `den = mention_count(pronoun)` | `∑ num over entities = bound_mentions(pronoun) ≤ den`. An unbound mention lowers the sum and is reported as unbound, never rounded up to certainty. |
| **P-PRED** | opposition weight | `w(a,b) = supersessions(a→b) + supersessions(b→a)` | symmetric; exactly 0 for a pair never seen — the 16-pair table is replaced by something that grows from evidence |
| **P-ORD** | precedence ratio | `p(a,b) = before(a,b) / (before(a,b) + before(b,a))` | in [0,1]; denominator 0 ⇒ undefined ⇒ `undecidable`, never 0.5 by default |
| **P-DIS** | marker support | `segments(marker, kind) / segments(marker)` | `∑ over kinds = classified(marker) / total(marker) ≤ 1`; unclassified segments remain in `total` |
| **P-EXI** | **nothing** | — | stated so nothing pretends to estimate a fact |

## A2.6 — The threshold is a stated integer, not a hidden score

Each learned ratio is compared against a **declared integer threshold in config**, as exact rational comparison (`num/den` against `t`) rather than float. Below it, the gate returns `undecidable`, which P-Primary routes to `hold`. So any verdict can be re-derived by hand: counts, threshold, comparison. A learned weight never decides alone and never decides silently.

## A2.7 — Bounds, because a phone runs this offline

Indexed by node id; every operation touches only the degree of the nodes in the utterance — `O(edges touched)`, never `O(graph)`. Caps per turn window are declared config, not discovered at runtime. Compaction **archives** a cold subgraph and keeps its bytes; the archive is still a graph, still replayable.

## A2.8 — The case the graph must earn

A flat record answers everything the labelled corpus can ask, which is why §7 could not separate the split. The graph earns its place only where a query needs **more than one hop**:

```
"Write to his employer"  (turn 2)   — is "his" bound?
  hop 1: his → alias → entity
  hop 2: entity → asserts → "stole from the till" (turn 1)
  flat records: two lookups and no path, so nothing can state that the second
  fact is about the same person the pronoun picked
```

**Deciding fixture:** one two-hop case a flat record cannot answer and the graph can. If no such fixture survives the first gate, flat records win and the graph is dropped — §7's clause applied to its own storage.

## A2.9 — Unchanged from A1

One writer per gate; one canonical simplest form per aspect; lossy normalisation with `undecidable` where the loss could change a verdict; per-gate fixture tests; P-REF first; BRIEF 010 may not read `resolutions` until P-REF is real; no dependency, no ML library, no Q change, no build authorised here.

---

**Corrected same day.** The first version of this table stated both the P-REF and P-DIS invariants as summing to 1. Neither does: the first ignores unbound mentions, the second ignores unclassified segments. Both now sum to 1 **only under perfect coverage**, and the actual bound is written down. An invariant that quietly assumes coverage is the same trust-me error the addendum was written to forbid, so it is corrected rather than left to look tidy.

*Addendum, not an edit. Premise the architect's; graph schemas, the five operations, the four-part standard, the formulas, integer arithmetic and the earning clause are the specialist's.*
