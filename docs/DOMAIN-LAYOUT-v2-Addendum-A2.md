# Domain layout v2 — Addendum A2: the address is not the memory

**Amends:** `DOMAIN-LAYOUT-v2` §4–§6. Append-only.
**Direction from the architect:** *"memories should be represented as a relational web of interconnected nodes, not a gatekeeper of the knowledge."*
**Issued by:** Buff (PM) · 2026-12-04

## A2.1 — The correction this makes to my own framing

v2 argues that the address must be built from content rather than from verdicts. True, and not enough: **the address is not the memory.** The address is where a node sits. The memory is the node *and its relations*. A coordinate can file; only relations can recall.

So v2 §6's line — *a good brain files by use* — is half the sentence. The other half is this: a good brain **retrieves by relation**. The tesseract gives the first; nothing in the current code gives the second, and the ruling is that the second is what memory *is*.

## A2.2 — Two graphs, both required

| | address graph | relation graph |
|---|---|---|
| edges mean | one axis differs (Hamming 1) | one content relation holds |
| built from | the four content axes | P's bindings, shared actors and targets, same event, sequence, contradiction |
| size | 16 vertices, 32 edges | one edge per relation, no fixed bound |
| job | put it in a bucket | find its neighbours |
| failure mode | memories that belong together land apart | memories that share nothing get linked by accident |

**Recall is bucket, then traverse.** Address narrows; relations walk. Neither substitutes for the other: an address alone returns a bin, and relations alone have no entry point.

## A2.3 — What "not a gatekeeper" forbids, concretely

1. **The address never withholds.** Refusal is status (A5), never a coordinate. A node's position is a fact about its content and does not move because it was judged.
2. **Relations are not permissions.** A node may sit next to another without being allowed to surface it; the traversal filter reads status, and it reads it *after* the walk, not instead of it.
3. **Filter first, and you have built the gatekeeper.** Retrieval order is fixed: bucket → traverse → filter by status. Any implementation that filters before traversing has quietly converted the store into an approval queue, which is the thing the ruling forbids.
4. **A refused payload keeps evidence edges, not knowledge edges.** It records what it targeted and that the attempt happened (A5); those edges are not traversable as material and never become prompt for learning.

## A2.4 — Where this lands in code, when the brief comes

An edge store beside the node store: `{ from, to, relation, provenance, seal }`, append-only, one relation type per row, no inferred edges without a recorded basis. Retrieval: address bucket, then bounded traversal (N hops, deterministic order), then the status filter. The spatial web and the Merkle bonsai are the natural carriers; neither currently stores an edge with provenance, so neither is the relation graph yet.

## A2.5 — Falsifier

Measure recall@k with edges and without, on the labelled set. If the relation graph never beats the address bucket alone, the web is decorative and must be said to be decorative — the same rule as everything else here: earn the position, or record that it hasn't.

## A2.6 — Attribution rule for written quoting

A line by the architect is quoted verbatim and attributed to him. A *variant* of one of his lines is the author's own and is signed by the author. The topology sheet carried a variant signed `K.S.W.`; that signature comes off, the variant stays and takes its maker's name, and the original appears in his words:

> *"Memories should be represented as a relational web of interconnected nodes, not a gatekeeper of the knowledge."* — Kyle S. Whitlock

---

*The ruling, the line and the attribution rule are the architect's. The two-graph split, the retrieval order, the evidence-edge rule and the falsifier are the specialist's.*
