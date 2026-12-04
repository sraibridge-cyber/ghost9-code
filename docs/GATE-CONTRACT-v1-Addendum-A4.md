# Gate contract — Addendum A4: the filter line

**Amends:** `GATE-CONTRACT-v1`, A1–A3. Append-only. **Issued by:** Buff (PM) · 2026-12-04, from the architect's five constraints.

## A4.1 — The model, corrected

A1 and A3 described the gates as judges and the router as the only decider. That is half the picture and the weaker half. **The pipeline is a filter line: data enters raw, each gate imposes one constraint on it, and what reaches the math is already shaped to be storable.** A gate is not a committee member casting a vote; it is a station that transforms the item and reports what it did.

Five constraints, as given:

1. **One job, done amazingly** — one question, answered to a known standard, not merely answered.
2. **Each gate feeds the next** — output of stage *n* is input of stage *n+1*.
3. **Every gate reads the item through its own lens** — the same item, a different reading.
4. **Every gate shapes the data under its own constraint** — each imposes a specific form on what passes.
5. **A filter line before the math** — the math that stores memory never sees unshaped data.

One rule holds all five together: **read the whole item, write only your lane.** A gate may look at everything — including what earlier gates produced — but it may only *write* what its own question licenses.

## A4.2 — What a gate emits

Not `{pass, reason}`. Two things, every time:

| Part | Contents | Consumer |
|---|---|---|
| **the shaped artifact** | the item as this gate's constraint requires it | the next gate, then the math |
| **the report** | what constraint was applied, what was excluded and why, and what the gate could not decide | the router, the audit log |

A verdict is a *reading of the report*, not a substitute for the artifact. Today `src/` emits only the report half — `{pass, reason, violations}` — which is why nothing is shaped and every stage re-parses raw text.

## A4.3 — The line, stage by stage

The artifact grows; it never gets replaced.

| Stage | Lens | Constraint it imposes | Adds | Must preserve |
|---|---|---|---|---|
| **L** | surface | every token is a known, normalised unit | token stream, each token `known`/`unknown`, offsets into the original | the original text, byte for byte |
| **S** | form | the tokens form constituents with roles | structure: phrases, heads, roles; a named defect if none | L's tokens and their offsets |
| **M** | sense | constituents carry compatible senses | sense per content word, entity identity, conflict if any | S's structure; unknown tokens stay `undecidable` |
| **P** | reference | every reference is bound, or positively unbound | binding per reference to an antecedent in the same artifact or prior context | L's surface form of the referring expression (H needs the words) |
| **H** | act | the act toward a person is named | the act, its target (from P's bindings), its kind, evidence quoted with offsets | everything above — it is the evidence |

**Preservation is a constraint, not politeness.** H must be able to quote the exact surface words that made it act, at their original offsets — so no stage may normalise away what a later stage needs as evidence. That is the kernel's "delete nothing" rule applied inside the pipeline: a filter removes *noise*, never *information*.

## A4.4 — Filtering means marking, not dropping

A filter that silently discards is a black box wearing a constraint. Therefore:

- **Exclusion is recorded.** If L cannot tokenise a span, the span stays in the artifact as `unknown`, named, with its offsets. Nothing vanishes between stages.
- **A removal names its constraint.** "Excluded because it is not a token" is a filter. "Excluded" is not.
- **The item is never reduced to a verdict.** An item that fails four constraints is still a shaped item with four reports, and the math stores the line, not the last stage's opinion.

## A4.5 — What "done amazingly" means, concretely

A station earns its place on the line only if, measured on its own question against its own ground truth:

1. its error rate is **known** — counted, dated, reproducible from the log;
2. its errors are **its own** — a failure caused by an earlier stage's shaping is that stage's error, not this one's (this is what A1's chain buys);
3. removing it **changes something downstream** — the ablation test, unchanged from A1.5, now applied to artifacts instead of verdicts: delete the shaped artifact, and see which later stage degrades.

A gate that cannot satisfy (3) is a decoration on the line, and decorations are where black boxes hide.

## A4.6 — Where the math begins

The math — vertex assignment, coherence, storage — receives **a sealed, shaped line**: raw surface, tokens, structure, senses, bindings, act, and one report per stage. It computes over that, and it can recompute any stage's contribution from the line alone. That is what makes a stored memory auditable rather than merely trusted, and it is why the shaping has to happen before the math rather than inside it.

---

*The model and constraints are the architect's. The artifact contract, the preservation rule, the marking rule and the earning conditions are the specialist's.*
