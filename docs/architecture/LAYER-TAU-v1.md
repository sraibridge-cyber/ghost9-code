# Layer τ — v1: one threshold per layer, configured once, and the same formula at every level

**Owner's principle, 2026-12-13:** *"if we plan to have a multi layer tau (like entry, STM, LTM, training, entropy, etc) it must be configured per layer and CC + SS formulas both show how to fractal configure."*

**Written by:** Buff (PM), 2026-12-13. **Base:** `b647d5f`. **Authority:** this file decides configuration shape and the rules that keep it honest. It does not choose a number. Every number in it is the owner's, and every number it moves is measured before and after.

---

## 1. What is wrong today, counted

There is no single θ. Measured on this tree: **ten distinct stored values** (twelve uses in `config/`), **three literals in `src/`** (`0.9430`, `0.943`, `0.95`), **one derived value** (`TAU * 0.95`), and **two copies in the UI**. Not one place lists them:

| value | where | what it judges | scale |
|---|---|---|---|
| `0.9430` | `coherence_calculus.js:13` | ingest: μ ≥ τ | CC v3 |
| `0.89585` | `coherence_calculus.js:216` (`TAU * 0.95`) | "tau_ltm" — a derived value with no record and no test | CC v3 |
| `0.9995` | `config/thresholds.json` `stm_min` | STM tier | tier |
| `0.9998` | `config/thresholds.json` `ltm_min` | LTM tier | tier |
| `0.9995` | `config/thresholds.json` `five_laws_tau` | entropy engine | five laws |
| `0.9995` | `config/thresholds.json` `bonsai_ltm_tau` | fidelity tree | bonsai |
| `0.943` | `merkle_bonsai.js:18` BONSAI_TAU | leaf vs branch | bonsai |
| `0.943` again | `merkle_bonsai.js:35` and `:119` | **a fabricated μ** when a node carries none — an R9 default inside a declared layer | bonsai |
| `0.95` | `ghost_rip.js:17` RIP_TAU | training | RIP |
| `0.2431` | `config/cc_v4.json` | C candidate | CC v4 |
| `0.007265` / `0.001236` / `0.092375` | `config/clf.json`, `config/hv.json` | classifier, harm margin | probability / logit |
| `6.105` | `config/lm.json` | perplexity | nats |
| `0.5` | `config/m_gate.json` `cohesion_min` | cohesion | WordNet ancestry |
| `1e-6` | `config/cc_structure.json` `floor` | the floor under every domain score | ratio |
| `0.2265` | `config/m_v2.json` `threshold` | M2 cohesion, cross-topic only | model score |
| `0.9995`, `0.9998` | `ui/ghost_api.js:47-50` | a **second copy of the tier rule, in the browser** — a thirteenth and fourteenth occurrence, not a new value | tier |

**One more, found while counting:** `merkle_bonsai.js:35` and `:119` give a node with no μ the value `0.943`. That is an R9 default — missing evidence converted into a number — inside a module the census has just declared. The table does not fix it; naming it here is what stops it being counted as a description of something measured.

Three consequences, each already in the register as a separate item:

1. **#6 and Y11:** the same word, "threshold", covers numbers that live on different rulers. Comparing them is meaningless and nothing stops a reader from doing it.
2. **#5:** tiers are thresholds, but the *layers* they govern are not described anywhere.
3. **H and G:** two LTMs and two canonical values, because there is no place where a layer states its own τ and nothing else.

The owner's instruction fixes the cause, not the symptoms: **a threshold belongs to a layer.** If it does not name its layer and its scale, it is not a threshold; it is a number loose in the code.

## 2. What a layer is

A **layer** is a boundary with four things:

1. an **id** and an **order** (it receives what the previous layer produced),
2. a **term vector** — what it scores, and with what weights,
3. a **τ** on its own **scale**,
4. a **status**: `live`, `declared`, or `unknown`.

A layer with no code is `declared`. A layer whose evidence is missing is `unknown`. Neither is ever `live` by default (R9). This is the same discipline the module census adopted, applied to thresholds.

**A boundary judges; it does not adjust.** A layer may refuse what reaches it. It may not re-score a value produced on another scale, and it may not pass a number up in place of a verdict.

## 3. CC, fractal: the same operator at every level

The operator is the owner's and is not changed:

> μ = exp( Σᵢ wᵢ · ln sᵢ ),  with Σ wᵢ = 1, and sᵢ floored

What the layer table supplies is **which** sᵢ, which wᵢ, and which τ. That is what makes the form fractal rather than several unrelated formulas:

| | **level 0 — entry** | **level n — any other layer** |
|---|---|---|
| terms `sᵢ` | the eight admission invariants: signal, energy, temporal, spatial, cognitive, ethical, declarative, novelty | that layer's own terms — e.g. fidelity, ancestry depth, recall agreement for the bonsai layer; coherence-under-transformation for training |
| weights `wᵢ` | the admission weights | that layer's weights, summing to 1 |
| floor | `config/cc_structure.json` floor | that layer's floor, declared |
| μ | `exp(Σ wᵢ ln sᵢ)` | `exp(Σ wᵢ ln sᵢ)` — **identical** |
| verdict | `μ₀ ≥ τ₀` | `μₙ ≥ τₙ` |
| scale | `cc_v3` | named per layer, never compared to another |

Two layers may share a term vector. When they do, the table says so (`terms: "shared:cc_v3"`), and that layer is a **τ-only layer**, not a fractal instance. The distinction is recorded because it is the difference between "the same measurement judged twice" and "a new measurement at a new level". Writing it down stops the second from being claimed when only the first is true.

## 4. SS, fractal: the parent's C is the child's SS

The owner's formula is a three-valued conjunction:

> SS = C ∧ R ∧ G, with FAIL dominant, UNKNOWN absorbing below FAIL, and no missing key ever resolving to PASS

The fractal step needs no new algebra, only a substitution that is already implied by it:

```
SS₀ = C₀ ∧ R₀ ∧ G₀        C₀ = the entry layer's CC verdict
SS₁ = SS₀ ∧ R₁ ∧ G₁       C₁ := SS₀
SS₂ = SS₁ ∧ R₂ ∧ G₂       C₂ := SS₁
…
SSₙ = SS_{n-1} ∧ Rₙ ∧ Gₙ
```

The parent does not re-score coherence. It **consumes the child's verdict as its C term**. That is the fractal: one rule, applied to its own output, at every level.

**The consequence, stated before it is discovered:** a layer declared but not evaluated makes every layer above it `UNKNOWN`. That is not a defect in the formula; it is the formula telling the truth. It also means the memory layers cannot be switched on "later, silently" — while they are declared only, the top of the chain is UNKNOWN, and the record will say so on every item.

**And the other consequence:** action authorisation stays a separate evaluation, as CC v4 §8 already says. `A = C_a ∧ R ∧ G` is not `SS`. A layer table must never make an action inherit the system's verdict, or the reverse.

## 5. The configuration

One file, `config/layers.json`, versioned, and one resolver, `src/layers.js`. Nothing else may hold a threshold.

```json
{
  "version": 1,
  "layers": [
    { "id": "entry", "order": 0, "scale": "cc_v3", "tau": 0.943,
      "status": "live", "terms": "admission8", "weights": "admission8",
      "evidence": "src/coherence_calculus.js:205", "config_version": 1 },
    { "id": "stm", "order": 1, "scale": "tier", "tau": 0.9995,
      "status": "live", "terms": "shared:cc_v3", "weights": "shared:cc_v3",
      "evidence": "config/thresholds.json", "config_version": 1 },
    { "id": "ltm", "order": 2, "scale": "tier", "tau": 0.9998,
      "status": "live", "terms": "shared:cc_v3", "weights": "shared:cc_v3",
      "evidence": "config/thresholds.json", "config_version": 1 },
    { "id": "training", "order": 3, "scale": "rip", "tau": 0.95,
      "status": "declared", "terms": "seventeen_laws", "weights": "uniform17",
      "evidence": "src/ghost_rip.js:17", "config_version": 1 },
    { "id": "entropy", "order": 4, "scale": "five_laws", "tau": 0.9995,
      "status": "declared", "terms": "controlled_entropy", "weights": "uniform5",
      "evidence": "config/thresholds.json", "config_version": 1 }
  ]
}
```

**Resolver rules, each of which is a test:**

1. **No default.** `tauOf(id)` on an absent layer returns `UNKNOWN`, never a number.
2. **No cross-scale read.** `tauOf` returns `{value, scale, status, source, config_version}`. A caller that compares two records must state both scales; the resolver exposes no operation that compares across them.
3. **No duplicate id, no duplicate order**; order is strictly increasing.
4. **τ ∈ (0,1]** and finite. A non-numeric τ is an error, not a coercion.
5. **`status: live` requires an evidence line** that exists in the tree. A `live` row whose evidence line is gone is an error.
6. **A layer's τ is never derived from another's.** `0.943 × 0.95` disappears, because a derived value with no record cannot be named by a layer.
7. **The gate thresholds that are not coherence** — classifier probability, perplexity nats, harm margin, cohesion — are registered in the same file as `kind: "instrument"`, with their own scale. They are not layers, and the file says so.

## 6. Migration, in four phases, each measured

| phase | change | acceptance |
|---|---|---|
| **P1** | `config/layers.json` + `src/layers.js` + `scripts/scan_tau.js` + a probe | the table holds the **existing** numbers; **no consumer changes**; no verdict moves; every number equals the constant it names, printed side by side |
| **P2** | consumers read the resolver; the three literals in `src/` and the derived value are deleted | the scan fails on `0.9430`, `0.943` or `0.95` appearing in `src/` outside `layers.js`, and on any of the ten stored values missing from the table; verdicts unchanged; `TAU * 0.95` and the fabricated μ are removed and reported as findings, not replaced |
| **P3** | `ui/ghost_api.js:47-50` stops holding a second copy of the tier rule | the browser gets tier labels from the kernel, or the offline simulation says plainly that it is a simulation |
| **P4** | declared layers are implemented one at a time, each in its own brief | each brief moves only its own layer, and the item's chain shows the layer's verdict |

P1 is one session and it changes no behaviour. That is the point: the table must be able to describe what is already there before anyone trusts it to govern something new.

## 7. What this settles, and what it does not

**It settles, structurally:** TECH_DEBT #5 (thresholds hardcoded), #6 (two rulers), H (two LTMs), G/Y11 (canonical τ), and the fourth copy in the UI. After P2 there is one place a threshold can be, and it names its layer and its scale.

**It does not settle:** *which number each layer uses.* That is the owner's, and the table holds his answer rather than choosing one. Y11 stays open until he gives the canonical value; the table makes the question answerable by putting the candidates side by side with their scales and their evidence.

**It does not settle:** whether the eight admission domains are the right terms for the upper layers. The table can record `shared:cc_v3` honestly; claiming a new measurement at a new level is a research decision, and it is his.

## 8. The two things that must not happen

1. **A layer that re-scores another layer's output and calls it fractal.** If the term vector is the shared one, the table must say `shared`. A τ-only layer is useful; a τ-only layer describing itself as a new instance is the `0.9997` defect in a new place.
2. **A missing layer quietly passing.** The chain is a conjunction. An unevaluated layer yields UNKNOWN, and UNKNOWN travels up. A layer that is not implemented yet must cost the top of the chain its PASS. That is the price of the fractal and it is not negotiable.

---

*The layers, the two formulas and the numbers are the architect's. The table, the resolver rules, the scan and the four phases are the specialist's. A threshold that does not name its layer is not a threshold.*
