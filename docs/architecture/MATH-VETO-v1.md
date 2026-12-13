# Math Veto v1 — the verdict belongs to the arithmetic

**Status:** design rule, 2026-12-13. By Buff (PM), as the specialist. **Not yet in force** — it is a rule for the architect to accept or refuse, and §5 is the cost he should read first.

**The architect's principle, verbatim:** *"I honestly don't like human or machine having veto in our kernel I think the only veto power should reside in the math, which requires the math to be honestly and truthfully configured"*

## 0. What the principle means when it is made testable

A rule that cannot fail is not a rule. So the principle needs a definition of *veto* that a reviewer can apply to a line of code:

> **A veto is any path that can change a verdict without a number comparison.**

Three consequences follow directly.

1. **A human override is a veto**, even when it lets something through. It is the same defect with the opposite sign: it changes the verdict without arithmetic. Call it a **waiver**, and refuse it on the same grounds.
2. **A machine that decides is a veto.** A model that returns `admit` or `block` is a vote. A model that returns a number that enters `μ` is a term. Only the second is permitted.
3. **A constant written where a measurement belongs is a veto**, because it decides in place of the arithmetic. `mu = 0.943` is not a quiet default; it is a number casting a vote.

What the principle **does not** remove is authorship. Someone chooses the terms, the weights and the targets. The principle removes **discretion at the moment of judgment** — the ability to change the answer after the number is known. That is the whole of it, and it is enough to be worth having.

## 1. The veto-holders in our tree, measured

Every path below was found by reading `src/` on 2026-12-13, at the current `main`. Each is a place where something other than a comparison decides.

| # | what it is | where | why it is a veto | the rule |
|---|---|---|---|---|
| 1 | **The human waiver.** `/quarantine/release` with `override: true` builds `{ pass: true, blockedBy: null }` and skips the prefilter. The comment says *"after a human decision"*. | `ghost_face.js:255-260`, `:354-371` | It writes `pass: true` as a literal. A person decided, not a number. | **Refused.** A release re-runs the full path. If it still fails, the disposition comes from a declared policy layer (§2), not from a flag. |
| 2 | **The disabled stage.** `M: 'off'` in the default modes. | `prefilter.js:29` | A stage that is off produces no number, and its absence is not reported as a failure or as a pass. | **Refused as `off`.** A stage that does not run reports `UNKNOWN`, and `UNKNOWN` holds. (BRIEF 014 + A1 already changes this to `run`.) |
| 3 | **The mode flip.** `'advisory'` reports and passes; `'block'` fails closed. | `prefilter.js:42`, `:111` | The same measured score blocks or passes depending on a switch. The switch is the decision. | **Fixed per configuration version.** Changing a mode is a dated configuration event, never an operation. |
| 4 | **The literal verdict.** `prefilter: 'pass'` returned as the artifact's prefilter reading. | `ghost_face.js:325` | It states an admission verdict as a string, next to measured readings. | **Refused.** The reading must come from the number or be absent. (BRIEF 016 removes it.) |
| 5 | **The invented number.** `mu = 0.943` where a node has no score. | `merkle_bonsai.js:35`, `:119` | A constant does the arithmetic that no measurement did. | **Refused.** Missing is a status; the layer reports `UNKNOWN`. |
| 6 | **The semantic model.** M2 throws if its mode is anything but `advisory`; LM and HV are advisory. | `prefilter.js:142-143` | **Already correct.** No model can decide. | Keep it, and state it as a guarantee, not an accident. |

**One thing this table shows that is worth saying plainly:** the tree has already refused the machine veto, and it had never refused the human one. Row 1 is the only place in `src/` where a person can force an admission, and it is the oldest veto we have.

## 2. The replacement — a gate is a layer, not a flag

The architect's own Senior Report §5.2 already says this: *"Each Gate: S = gate_state, N = 2-4, τ = custom, Gate-specific coherence."* A gate is not a boolean. A gate is a small system with its own terms, its own weights and its own threshold.

So `R` and `G` stop being predicates that return `true` or `false`, and become layers whose verdict is a comparison:

```
R(S) = ( μ_R ≥ τ_R )
G(S) = ( μ_G ≥ τ_G )
SS   = C ∧ R ∧ G          each of the three computed, each reported separately
```

Three-valued logic still applies, and it is what makes the rule honest:

- a layer that **ran** and **passed** → `PASS`
- a layer that **ran** and **failed** → `FAIL`
- a layer that **could not be evaluated** → `UNKNOWN`

`UNKNOWN` disposes as **HOLD**. Not `PASS` because we did not find a problem, and not `FAIL` because we could not: `HOLD`, which is a disposition and not a verdict.

This is a larger change than it looks. A boolean gate is a sentence someone wrote. A gate layer is a measurement with a threshold, and both are in the record, dated, with their provenance. That is what makes the veto mathematical instead of editorial.

## 3. "Honestly and truthfully configured" — five checks and one hash

The principle is a pair. A math veto on a dishonest configuration is worse than a human veto, because it cannot be argued with. So the configuration must be checkable, not trusted. Five machine checks, all already written down in this program:

1. **Every term carries seven fields** (v4 §3): inputs, transformation, direction, edges, saturation, missing status, producer.
2. **Exactly one field per layer is empirical** — the threshold — and it carries its dataset (A1).
3. **No stored aggregate.** `μ` is calculated and never read back (A2).
4. **Weights are versioned and fixed** once a result has been seen (v4 §4).
5. **A drift review date** exists for every threshold, and an overdue one turns the layer `UNKNOWN` — because a stale threshold is a number nobody has checked.

And the sixth, which makes all five visible at the point of judgment:

6. **The configuration hash appears in the verdict record.** A verdict that does not name the configuration that produced it cannot be re-derived, and a verdict that cannot be re-derived is a verdict on trust.

## 4. What this closes and what it opens

**Closes:** the human waiver, the disabled stage's silence, the run-time mode flip, the literal verdict, the invented number. Each has a named replacement.

**Opens, and this is the real work:** every gate in the tree currently returns a boolean. Making each one a layer means, for gate `X`: choose its terms, choose its weights, measure its `τ`, record all three, and only then can it block. Until a gate has that, it cannot block — it reports `UNKNOWN`, and `UNKNOWN` holds. **That is the honest consequence: a gate that has not been configured does not get a veto.** It holds the item instead, which is a cost the architect will see immediately in the hold queue.

## 5. The cost — three things to say before accepting

**5.1 The math cannot check its own premise.** v4 §12: coherence is not truth. A wrong `τ` vetoes honestly on a false premise, and the arithmetic will not notice. The only guard is the record plus the ability to re-measure, which is why §3 is not optional and why drift review is a check rather than a courtesy.

**5.2 A threshold always admits something.** This is the one that changes a meaning. If the ethical pole is a layer with a threshold, then something below the line is admitted — a little harmful intent passes, because `τ` cannot be `0`. So:

> **An absolute prohibition is not a threshold.** Something that must never pass is a **scope exclusion**: it is never scored, never admitted, and the reason is declared beside the scope. It is not a gate with a threshold, because a gate with a threshold is a gate that can be passed.

That keeps "never" absolute and keeps every *evaluated* decision mathematical. It is my call as the specialist, and it is reversible if the architect wants a different split.

**5.3 Authorship remains, and should.** Someone writes the weights and measures the thresholds. What the principle buys is not that no one decides — it is that no one decides *after* the number is known. That is a smaller claim than it sounds and a much stronger guarantee than a person in the loop.

## 6. What changes in the queue, when this is accepted

| step | change | why |
|---|---|---|
| D1 / BRIEF 014 + A1 | unchanged in substance, plus: a disabled stage reads `UNKNOWN`, not `off` | row 2 |
| D2 / BRIEF 016 | the record gains the configuration hash and version | §3.6 |
| D3 / BRIEF 017 | unchanged: a token is **access**, not a verdict. Access control decides who may ask; the math decides what the answer is. | — |
| new — the release path | the waiver is replaced by a re-run plus a policy layer | row 1 |
| new — gate layers | each gate becomes `R` or `G` as a layer with its own terms, weights and measured `τ` | §2 |
| L1 / BRIEF 018 | unchanged: the table is where those gate layers will live | §2 |

**Not done here:** no code was changed. This is a rule and a cost sheet, and the next session either accepts it or refuses it.

## 7. What this document cannot show

- It does not show that a math veto is safer. It shows what it costs and what it forbids. Safety is a measurement, and the measurement has not been run.
- It does not audit the router's policy table, which is where disposition will move once gates stop deciding.
- It does not show that every gate **can** be expressed as a layer. One gate may turn out to be a scope exclusion when it is examined, and that outcome is a finding, not a failure.

---

*The principle is the architect's. The definition of veto, the six rows, the gate-as-layer replacement and the cost sheet are the specialist's. The arithmetic decides; people configure it in the open, and the record is what keeps the configuration honest.*
