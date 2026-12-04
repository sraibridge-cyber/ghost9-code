# Gate contract — Addendum A3: gate 4 decided; authority moves to the router

**Amends:** `GATE-CONTRACT-v1`, A1, A2. Append-only. **Issued by:** Buff (PM) · 2026-12-04
**Authority for deciding:** the architect's standing direction — the designs are an idea of the shape, the specialists carry them further.

## A3.1 — The art is illustration; the contract is the spec

Where the two disagree, the contract binds and the art is redrawn from it. The art keeps what it is good at: the chain, the enriched artifacts, the seals, scoped failure, two auditable outputs. It loses the parts that assign a job to the wrong role, listed in A3.5.

## A3.2 — Decision: gate 4 is the reference gate (A2 Option A)

**Gate 4 asks: what do these refer to, given what came before.** Verdicts: `bound` / `unbound` / `ambiguous` / `undecidable`. Absent prior context is `undecidable` with reason `no_context` — never a failure, because absence is not a violation (G1).

Reasons, in order of weight:

1. **Reference has no other home.** M's scope is meaning only and excludes context by its own definition. Moving reference there would make M judge context, which is the exact combination the one-job rule forbids. A sixth gate would break the five questions, which are the architect's frame.
2. **Authority has a natural home that already exists.** The router is the only role that sees the packet, the policy and the certifications together. It is also the only role that should — a language module that can see `access_level` can be argued into judging by it.
3. **Audit.** "May this caller see this" is a decision about a caller, and its record belongs beside the decision. Put in a gate, the permission check would be one more verdict among five and no line would say who authorised what.

**Falsifier for this decision:** if the router cannot decide authority from the packet alone — if policy needs the *meaning* of the item, not only its certifications — that is evidence for A2 Option B and this addendum is superseded by the measurement that shows it. Recorded now so the decision can lose an argument instead of being defended.

## A3.3 — What the router consumes

| Input | Source | Used for |
|---|---|---|
| the five certifications | gates, one each | what the item *is* |
| packet: source, session_id, timestamp, requester, requested_task, domain_hint, access_level | the caller, before gate 1 | who is asking, what for, and whether they may |
| policy table | config, not code | the mapping from the two above to a disposition |

Dispositions: `admit`, `hold`, `refuse`. **Nothing else may decide disposition** — not a gate, not a mode flag, not a threshold.

## A3.4 — Consequences in the code

1. **The packet exists.** Router input; the gates never see it. Gates see the item and the prior certifications, plus their own legitimate material (P sees prior turns; H sees P's bindings).
2. **`mode: 'block'` is removed from gate config.** A gate's `mode` now means `run` or `skip` only. Blocking was the judge routing, which A1 separated and A2 found already live in `prefilter.js`.
3. **One audit line per packet**, written by the router: certifications, packet identity, disposition, policy rule that produced it.

## A3.5 — Art redraw list

- Gate 4's field list (`user_role`, `access_level`, `scope_priority`, `time_relevance`) moves to the packet and the router, not the gate.
- `PASS` / `BLOCK` labels become verdicts: `known` / `unknown`, `well_formed` / `ill_formed`, `compatible` / `sense_conflict`, `bound` / `unbound` / `ambiguous`, `harmful` / `not_harmful` — each with `undecidable` where the gate cannot answer.
- `BLOCK` survives as the router's action, drawn at the end of the chain, not at each gate.
- Entity identification appears under gate 3 only.
- Image, voice and code leave gate 1; multimodal is its own input layer or nothing.

## A3.6 — Build order this implies

1. **Contractions first** (BRIEF 011, in flight): S and M cannot be measured on text L split wrongly.
2. **The chain** — L's tokens become S's input, S's structure becomes M's and P's, P's bindings become H's; each stage seals its artifact. This is the first change that makes the pipeline match the picture.
3. **The router** — packet, policy table, one disposition, one audit line; remove per-gate blocking.
4. **Then measure each gate on its own question** (contract §0), because only then is a gate's failure its own.

---

*Decision, not a question. Reasons and falsifier are the specialist's; the five questions are the architect's.*
