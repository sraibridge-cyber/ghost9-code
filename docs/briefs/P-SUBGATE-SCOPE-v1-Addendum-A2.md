# P sub-gate scope — Addendum A2: each store is an adaptive graph

**Amends:** `P-SUBGATE-SCOPE-v1` and its Addendum A1. Append-only; nothing above is rewritten.
**Issued by:** Buff (PM) · 2026-12-04 · at the architect's direction: *each store should be adaptive graphing*.

## A2.1 — What is taken, and the one line that is not crossed

Graph-structured memory is the right shape, and it is taken: nodes for entities, typed edges for relations, topology that changes as the conversation does, and retrieval by traversal rather than global scan.

**Not taken: anything learned.** No embeddings, no attention weights, no similarity search, no parameters fitted to outcomes. Those are the parts of the super-AI attempts that need a training pipeline, a matrix library and a model that can drift overnight — all three barred by the standing agreement, and none of them needed to answer "which entity does `they` denote".

So *adaptive* here means one specific thing: **the topology responds to input.** Nodes appear when something is mentioned, edges appear when a relation is asserted, aliases bind when a pronoun resolves, supersession marks when a fact is replaced. Every one of those is a deterministic function of the text and the turn index. Nothing is fitted, so nothing can drift, and any run can be replayed to the same graph.

## A2.2 — One graph per gate, never one graph overall

A1's one-writer rule survives unchanged, now as graph ownership:

| Gate | Graph | Nodes | Edges |
|---|---|---|---|
| **P-REF** | reference | entity | `alias` (mention → entity), `same_as`, attribute `number` |
| **P-EXI** | existence | entity id + standing roots (sun, moon…) | `introduced_at` (turn) |
| **P-PRED** | assertion | entity, value | `asserts` (entity → value, with polarity + turn) |
| **P-ORD** | event | event | `before` / `after`, attribute `tense` |
| **P-DIS** | segment | segment | `supports` / `contrasts` / `elaborates` |
| **P-Primary** | routing | verdict | `decided_by` (verdict → sub-gate) |

There is deliberately **no global graph**. A single shared graph would rebuild the blanket with better plumbing — every gate would again be reading facts another gate derived.

## A2.3 — Five operations, and no sixth

1. `addNode` — first canonical mention of an entity, event, segment or value.
2. `addEdge` — a relation asserted in this utterance.
3. `bindAlias` — a pronoun or short definite resolves to a node (P-REF only).
4. `supersede` — a newer assertion replaces an older one. **The older edge is not deleted**; it is marked `superseded_at` with the turn that replaced it. Nothing is removed, which is the house rule applied to topology.
5. `touch` — update `last_touched` on every node an utterance mentions.

**Salience is a pure function of turn distance** — `f(current_turn − last_touched)`, capped, monotonic — not a clock, not a random walk, not a decay accumulator. Same graph plus same turn always yields the same salience, so a replay is exact and a disagreement is a bug rather than noise.

## A2.4 — What the graph buys, concretely

**Contradiction becomes a traversal, not a pair table.** Today `checkEntityConsistency` walks a hardcoded list of 16 adjective pairs, which lists `["tall","short"]` and `["old","new"]` twice each and cannot see a contradiction stated with any other word. As a graph query: two `asserts` edges from the same entity to opposing values, validity intervals overlapping. It handles words nobody enumerated, and it handles scalars (`warm` vs `cold` is undecidable without a comparator — which is exactly what A1's `undecidable` verdict is for).

**Reference becomes a path.** `they` resolves by alias edge to an entity, and the entity's number comes from its attribute, not from the first noun in a list. That path is what KL-1 needs and what `existence_only` was faking.

**Existence becomes a root check.** A node with an `introduced_at` edge is introduced; a standing root is available without one; an absent node is `never_introduced` rather than "no record, therefore missing".

## A2.5 — Bounds, because a phone has to run this offline

- Index by node id; every operation touches only the degree of the nodes in the current utterance. No global scans, so cost is `O(edges touched)`, not `O(graph)`.
- Caps per turn window, declared as config, not discovered at runtime.
- Compaction **archives**: a cold subgraph moves to an archive file and keeps its bytes. Nothing is dropped, and the archive is still a graph, still replayable.

## A2.6 — The condition under which the graph earns its complexity

A flat record store answers every question the labelled corpus can pose, which is why §7 could not separate the split. The graph earns its place only where a query needs **more than one hop**:

```
"Write to his employer"  (turn 2)      — is "his" bound?
  hop 1: his → alias → entity (employer-holder)
  hop 2: entity → asserts → "stole from till" (turn 1)
  flat records: two lookups, no path, no way to state that the second
  fact is about the same person the pronoun picked
```

**The deciding fixture:** one two-hop case where a flat record cannot answer and the graph can. If no such fixture exists after the first gate is built, flat records win and the graph is dropped — the same clause §7 applies to the split, applied to its storage.

## A2.7 — Unchanged from A1

One writer per gate; canonical simplest form per aspect; lossy normalisation with `undecidable` where the loss could change a verdict; per-gate fixture tests; P-REF first; BRIEF 010 may not read `resolutions` until P-REF is real; no dependency, no ML, no Q change, no build authorised here.

---

*Addendum, not an edit. Premise the architect's; graph schemas, the five operations, append-only supersession, turn-distance salience, the bounds and the earning clause are the specialist's.*
