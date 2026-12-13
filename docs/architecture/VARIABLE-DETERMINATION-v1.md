# Variable Determination v1 — how every input to CC and SS is populated

**Status:** design record, 2026-12-13. Written by Buff (PM) after reading the owner's own CC and SS documents from Google Drive.
**Amends nothing by itself.** It replaces the informal answer to *"where do the numbers come from"* with the answer his documents already give, and it names where our tree departs from them.

**Owner's instruction, 2026-12-13:** *"pull the CC and SS documents from my drive to fully understand how to determine the proper variables to populate the formulas."*

## 0. The sources actually read

| document | Drive id | size | sha3-512 |
|---|---|---|---|
| Coherence Calculus and System Sanity v4 — Formal Mathematical Specification | `1-ChSYaIBONybVeJg-WuCpmT_NGkFPDYC` | 13,254 B | `c60e0b255cb69bd3…` |
| CC + SS configuration guide | `1TK2C8kJcKskSMx887yigIgvsSak_PieH3yAfNFZRe90` | 7,153 B | `52f55e10e9a459e4…` |
| SENIOR REPORT — CC & SS, Universal Framework Reference (2026-07-09) | `1cdtNLHsAPoIYI0NroSR8DPXfohAWv04XoY2MvwUE4zE` | 32,426 B | `074c7c72ef6faa53…` |
| CC + SS example — release pipeline (2026-10-16) | `179MWBAckZHl1Csh9fIJZgu3YynjcYuS8iCnP_xAgETY` | 46,235 B | `22ac51624fbbb621…` |

Copies are in `files/drive/`. **Not read in this pass, and therefore not cited:** `SENIOR_REPORT_CC_and_SS_Complete_Guide.md` (37,051 B), `CC_CONFIGURATION_FRAMEWORK_v2.md` (27,337 B), `WEIGHTED_CC_CONFIGURATION_GUIDE.md` (17,514 B), `CC_Pure_Formula_Reference.md`, and the v4 PDF/`Practical Operator's Guide`/`Worked Example` set. They are candidates for a later pass; nothing here depends on them.

## 1. The rule, in the owner's words

- **Senior Report §2.2, the variable table:** `S`, `N`, `sᵢ`, `wᵢ` are *"YOU"*; `μ` is *"CALCULATED"*; `τ` is *"YOU (empirical)"*.
- **Senior Report §2.5:** *"τ is empirical, not theoretical. It is determined by running high-quality samples through the system and observing the μ distribution."*
- **Configuration guide, Step 5:** *"What μ value means 'good enough'? This is NOT theoretical. It is empirical. Run high-quality samples through the system and observe the μ distribution. Set τ where the system should pass."*

So the rule the owner restated on 2026-12-13 is the rule his documents already carry: **one input comes from data, and every other input comes from a definition.** The definition is the lead's, and the value a definition produces at run time is the system's.

**Refinement that matters for the record:** τ is the only field whose *value* comes from measurement, but the *signature* on it is still the lead's. A measurement does not set a threshold by itself; it supports a threshold the lead accepts, dates and signs. That is why the layer record needs both a dataset and an owner.

## 2. The variable table

| symbol | what it is | class | who fills it | what the record must carry |
|---|---|---|---|---|
| `S` | the system being evaluated | lead | architect | boundary (included, excluded, interfaces), purpose, time window — v4 §2 |
| `N` | domain count | lead | architect | `N ≥ 2`; the list of active dimensions |
| `sᵢ` | domain score, `0 < sᵢ ≤ 1` | **system** | the running system | raw inputs and units, transformation, direction, edge cases, floors/ceilings, missing handling — v4 §3 |
| `wᵢ` | domain weight, `wᵢ > 0`, `Σwᵢ = 1` | lead | architect | version, date, rationale; **fixed once a result is seen** — v4 §4 |
| `τ` | threshold | **empirical** | the data, accepted by the lead | dataset, rows, method, out-of-sample check, drift review, date — v4 §6 |
| `R(S)` | rules | lead | architect | per rule: id, predicate, scope, evidence requirement, pass/fail/unknown, consequence, version — v4 §7 |
| `G(S)` | hard gates | lead | architect | per gate: id, test or assessment protocol, version — v4 §7 |
| `μ` | coherence | **calculated** | the operator | full precision, and never a stored constant |
| `SS` | sanity | **calculated** | the operator | `C ∧ R ∧ G`, reported with its parts |

**`μ` is not a variable.** The Senior Report lists it as *"CALCULATED"* and v4 §13 requires the full-precision value in the evaluation record. A number that is calculated, then written into a config file and read back as an input, has changed class without anyone deciding it should.

## 3. The order of determination

1. **Fix `S`.** Boundary, purpose, window. A boundary that does not say what is excluded cannot be evaluated.
2. **Choose `N` and the dimensions.** Each needs a unique identifier, definition, rationale, measurement method, scoring function, direction, evidence source, time window and owner (v4 §2). Dimensions *SHOULD* be checked for overlap and shared source data.
3. **Define each `sᵢ`.** Seven required properties (v4 §3). Higher must mean better, consistently. A genuine zero is not missing data.
4. **Set `wᵢ`.** The lead's judgement, versioned and fixed. Not re-tuned after a result (v4 §4).
5. **Measure `τ`.** The only empirical act. The method is in §4 below.
6. **Declare `R` and `G`.** The constitution. Three-valued, because a rule that cannot be evaluated is not a pass (v4 §7).
7. **Compute `μ`, then `SS`, and report the parts separately** (v4 §8).

## 4. How τ is determined — the method, not the number

v4 §6 is the strictest text the owner has written on this, and it is later than the guide:

> *"A threshold is not universal. It MUST be justified for the system, purpose, context, and costs of false passes and false failures. Score clustering alone cannot determine an acceptable threshold. Calibration SHOULD use reference cases, independently assessed outcomes or explicit risk criteria, documented selection methods, out-of-sample evaluation, and drift review. A value such as 0.9995 is not inherently safety-critical."*

Read as a procedure, that is five steps:

1. **Reference cases with independently assessed outcomes.** Not our own labels; outcomes assessed outside the scoring.
2. **An explicit risk criterion.** State the cost of a false pass and of a false fail, because the two are not equal in a harm gate.
3. **A documented selection method.** Youden's J, a fixed quantile, a stated operating point — named before the number is computed.
4. **Out-of-sample evaluation.** The threshold is fitted on one set and reported on another. A threshold fitted and reported on the same rows is a description of those rows.
5. **Drift review.** Re-measure when the system changes; record when and why.

**And the negative, stated plainly:** *score clustering alone cannot determine a threshold.* Two clusters with a clean gap do not make the gap a boundary. This is the same failure that made CC v4 look usable: its τ was fitted by a documented method on a set it was then reported on, and the score under it was at chance.

## 5. The two documents disagree, and the later one wins

| | Configuration guide (2026-09-16) | v4 formal specification (2026-11-01) |
|---|---|---|
| how τ is set | *"Run high-quality samples … Set τ where the system should pass."* | clustering alone is insufficient; five-part calibration (v4 §6) |
| default values | *"For safety-critical systems: τ = 0.9995. For non-critical systems: τ = 0.85."* | *"A value such as 0.9995 is not inherently safety-critical."* |

Both are the owner's. They are not the same claim. **v4 governs**, because it is later, formal, and stricter, and because it is the document that withdraws a default rather than publishing one. The guide's numbers survive as **defaults** — labelled as defaults, never presented as calibration. That is exactly the `target` / `tau` split already recorded in `LAYER-TAU-v1-Addendum-A1.md`.

## 6. What the fractal claim actually is, mathematically

The guide and the Senior Report both say CC applies recursively, and give examples: *"A global system might have N=8 and τ=0.9430 … The memory tier might have N=3 and τ=0.9995."* That is the layer table's warrant.

v4 §10 makes the recursion exact rather than illustrative. For subsystem `g` with local weights `v_{gj}` and parent weight `W_g`:

```
μ_g      = Π_j s_gj^{v_gj}
μ_parent = Π_g μ_g^{W_g}
w_gj     = W_g · v_gj          (the flattened global weight)
```

So the parent is the weighted geometric mean **of its children's aggregates**, and the flattened computation is equal to the nested one when the hierarchy partitions the dimensions. v4 §15.7 names that equality **hierarchy equivalence** and makes it a conformance test.

**This is the one test that can be run against the code we already have.** Group the eight domains into two parents, compute the parent μ from the two child μ's, and compare it with the flattened eight-weight computation. If the two disagree, the fractal claim is decorative in our tree. If they agree to full precision, the claim holds and the layer table can nest with a proof rather than with a promise.

## 7. Where our tree departs from these documents, measured

| finding | against | why it matters |
|---|---|---|
| `0.9430` is a literal at `coherence_calculus.js:13`, used as a pass boundary, with no dataset | v4 §6 | the one field that must be measured is the one that carries no measurement |
| `mu = 0.943` is a default for a node with no score, at `merkle_bonsai.js:35` and `:119` | v4 §5 (*"Missing … MUST be represented as distinct statuses, not silently converted to zero, one, or a neutral value"*), and §2.2 (`μ` is CALCULATED) | missing evidence is turned into a passing number by a constant that is itself a calculated value |
| the eight weights at `coherence_calculus.js:19-28` carry no version, author or date; the only check is that they sum to 1.0 | v4 §4 (*"Weights MUST be versioned and fixed"*) | a weight cannot be shown to be unchanged since the result it produced |
| domain scores are word-count tiers and repetition penalties | Senior Report §2.6 lists *"Word count tiers and repetition penalties"* as **not** CC but implementation | legitimate as implementation — but the record must say so, or a tier count reads as a measurement of coherence |
| `config/cc_structure.json` declares `floor: 1e-6` and labels itself *"chosen by reasoning, not yet validated on a labeled set"* | v4 §3 (floors must be declared) | **conforming.** The declaration is the correct form; it needs a date and an owner, not a change |
| gates are two-valued where an input cannot be evaluated | v4 §7 (*"any FAIL => FAIL; all PASS => PASS; otherwise => UNKNOWN"*) | already queued as B6; v4 is the citation for it |
| `provenance` in BRIEF 016 carries surface hash, seal and per-stage `ran`/`hash` | v4 §13 | the evaluation record also needs weights, `τ`, config version and full-precision μ; 016 carries none of the four |

**Not audited in this pass:** whether any consumer of `HR = μ × CH` survives in `src/`. v4 §8 withdraws it — *"The former (HR = μ × CH) is redundant when (CH) is a binary gate product"* — while the Senior Report's later appendix defends it as a second authority. That conflict is real, it is the owner's to settle, and it is **not** resolved here.

## 8. What this document adds to the layer table

Three corrections to `LAYER-TAU-v1.md` as first written, carried in `LAYER-TAU-v1-Addendum-A2.md`:

1. A term entry needs **seven** fields, not two. `producer` and `population` are not enough under v4 §3.
2. `μ` is never a stored field in any layer. It is calculated, reported at full precision, and never read back as an input.
3. The recursion has an **equation**, not only a habit: `μ_parent = Π μ_g^{W_g}`, with hierarchy equivalence as its test.

## 9. What this analysis cannot show

- It cannot say what τ **should** be at any layer. That is the measurement's job, and the measurement has not been run.
- It cannot show that the eight domains measure what they claim (measurement validity, v4 §16). That needs an independent assessment, not a reading of the code.
- It cannot settle the `HR` question, which is the owner's.
- It does not read the four unread documents listed in §0, and makes no claim about what they might add.

---

*The rule and the documents are the owner's. The procedure, the conflict table and the measurement of our departures are the specialist's. One input comes from data; every other input comes from a definition that is dated and signed.*
