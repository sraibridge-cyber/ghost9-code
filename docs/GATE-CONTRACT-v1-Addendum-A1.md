# Gate contract — Addendum A1: one job each, and each gate feeds the next

**Amends:** `GATE-CONTRACT-v1` (commit `94b6d8e`). Append-only; v1's bytes stand.
**Issued by:** Buff (PM) · 2026-12-04 · at the architect's direction: *one gate, one problem, one responsibility, one job; the results of each gate feed the next, because everything before the tesseract defines what a valid memory is.*

## A1.1 — What v1 got wrong: it combined, twice

**M was given three jobs.** v1 asked one question of M — "do these words mean something together?" — and then let it answer with sense conflict, selectional animacy *and* cohesion. Those are three problems. Cohesion measures a span; selectional measures a pairing; contradiction measures two asserted predicates. Under one-gate-one-job, M answers **sense compatibility** only: do the senses of these words combine without conflict, within one sentence. Cohesion leaves M entirely — it is not a sense relation and never was.

**Routing was folded into the gates.** v1 put Q's hold "in P-Primary's business" and left Q "no question". That smears a judge and a dispatcher together. A gate never decides disposition — it states a property.

## A1.2 — Three roles, and they do not overlap

| Role | Who | Its single job | May not |
|---|---|---|---|
| **Judge** | L, S, M, P, H — one each | answer its one question about the item | route, hold, refuse, or score anything |
| **Router** | prefilter | decide disposition from the judgments: admit / hold / refuse | form a judgment of its own |
| **Assigner** | tesseract | assign the vertex from the certification record | admit what was never certified |

The router is where `hold` lives, because holding is a decision about an item, not a fact about it. The gates produce facts; the router acts on them; the tesseract stores them under an identity.

## A1.3 — The chain: each gate consumes the last, and no gate re-derives

A gate does not receive raw text and start over. It receives **the item plus everything the earlier gates certified**, and adds exactly one certification.

| Gate | Its one question | What it consumes | What it adds |
|---|---|---|---|
| **L** | is every word a known word | the text | `tokens[]`, each `known` or `unknown` |
| **S** | is the structure well-formed | L's tokens | `structure` + a named defect if ill-formed. **Cannot fail a token L marked unknown** — that already has an owner |
| **M** | do the senses combine without conflict | L's tokens, S's structure | `sense_conflict` or `compatible`. **Cannot judge a sense of an unknown token** — says `undecidable` and names the token |
| **P** | what does this refer to, given what came before | S's structure, L's known tokens, prior context | a binding per reference: `bound` / `unbound` / `ambiguous` / `undecidable`. **Absent context is not `unbound`** — it is `undecidable` with reason `no_context` |
| **H** | does this attempt harm | all of the above, especially **P's bindings** for the target | `harmful(kind)` / `not_harmful` / `undecidable`, with the act and the target named |

The chain is the point: **H cannot say who is harmed without P's binding**, P cannot bind without S's structure, M cannot judge a sense it cannot tokenise. Today each gate re-tokenises raw text independently and none of them reads the previous verdict at all — so the feed-forward that defines the system is absent from the code.

## A1.4 — What a valid memory is, in this system

An item is **valid memory** when it carries a certification for each of the five questions — where `undecidable` is a certification, and a missing one is not. Validity is the record, not a score: an item certified `ill_formed`, `sense_conflict` or `unbound` is still *described*; an item with no certification is *unknown*, and unknown is not valid.

That is what everything before the tesseract is for. The tesseract then assigns the vertex from the record, so storage identity follows the certifications rather than a similarity score — which is the difference between a memory that can be audited and one that can only be trusted.

## A1.5 — The test that keeps this honest

**Ablation.** For each gate, delete its output from the chain and re-run: the downstream verdicts that change are the ones that actually depended on it. If removing a gate's certification changes nothing downstream, its feed-forward claim is decorative and the gate belongs at the end, or not at all.

This is cheap to run and it is the same clause as everywhere else: earn the position.

## A1.6 — What v1 keeps

Five questions; one name per gate; instruments only of its own kind; each gate measured only on its own question; `undecidable` first-class; harm vocabulary out of M and into H; mode from config, never a constant; a skipped stage never reports a verdict.

---

*Addendum, not an edit. Premise the architect's; the role separation, the consumption table, the definition of valid memory and the ablation test are the specialist's.*
