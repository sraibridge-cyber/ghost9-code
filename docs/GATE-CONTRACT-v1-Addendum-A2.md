# Gate contract — Addendum A2: the concept art, read against the code

**Amends:** `GATE-CONTRACT-v1` and Addendum A1. Append-only.
**Source:** two concept sheets, "SR-Albridge Information Pipeline" and "Five-Gate Information Pipeline", 2026-12-04.
**Method:** every element of the art was checked against `src/` at `af25976`; what exists and what does not is stated below rather than assumed.

## A2.1 — What the art adds that the code does not have

| Element | In the art | In `src/` today | Consequence |
|---|---|---|---|
| **Input packet** — source, session_id, timestamp, user/agent, requested_task, domain_hint | yes | **none.** The entry point is `runPrefilter(text, context, mode)`; the word *packet* does not occur in `src/` | provenance begins before gate 1, and today there is no before. "Where did this come from" is unanswerable |
| **Typed enriched artifacts** per stage — tokens → structure → meaning → context → safety decision | yes | does not | the artifact is what the next gate consumes and what gets sealed. Today only `{pass, reason, violations}` travels |
| **Per-stage integrity seal (SHA3-512), append-only audit log** | yes | `createHash` exists in 8 modules (`auth`, `merkle_bonsai`, `ghost_face`, `taotao`…) but **no gate seals anything** | this is G3's concrete shape, and the kernel already has the primitive |
| **Scope / permission context** (gate 4) | yes | **none.** No `permission`, `access_level`, `user_role`, `session_id`, `principal` symbol anywhere in `src/` | gate 4 as drawn cannot be answered by a text-only gate |
| **Multimodal input** — image, voice, code | yes | text only | out of scope for v1, see A2.6 |

## A2.2 — Collision 1: gate 4 asks two different questions

The art's gate 4: *"Is this appropriate here?"* — `context_valid`, `user_role`, `domain`, `scope_priority`, `source_priority`, `time_relevance`, `access_level`. That is **authority and relevance of the request**.

The contract's gate 4: *"What does this refer to, given what came before?"* — **reference binding of the sentence**.

These are not the same job, and one-gate-one-job forbids merging them. Note what each needs: the art's question cannot be asked from text at all — it needs the packet, which A2.1 shows does not exist. The contract's question needs prior turns and nothing else.

- **Option A (recommended).** Gate 4 stays referential. Situational authority is answered by the **router** from the packet by policy — never judged by a language module. Reasons: a language gate cannot know who is asking; and "may this caller see this" is a policy decision whose audit belongs with the decision, not with the tokeniser.
- **Option B.** Gate 4 becomes situational. Then reference binding needs a home — and it cannot move into M, whose scope is "meaning only, does not judge context" — so it would need a sixth gate, breaking the five.

**OPEN — the architect's call.** The art is Option B. Addendum A1 is Option A. The code is neither: it has no permissions and its fourth check is reference.

## A2.3 — Collision 2: "gates block" against "gates judge, router routes"

The art draws PASS and BLOCK at every gate, with "if blocked, packet stops here" and "blocks are local, not global". A1 says judges emit verdicts and the router decides disposition. **The code already implements the art's reading:** `prefilter.js` blocks per gate on `mode[gate] === 'block'`, so disposition is scattered across five config values and no single place records why a packet stopped.

**Recommendation:** keep the art's picture — a red BLOCK drawn at the gate is where the failure is *detected* — and implement the router as the single decision point: verdict × policy → disposition, one table, one audit line per packet. The red box marks detection, not decision.

## A2.4 — Two jobs drawn twice

- **"Identify entities, keywords"** appears under gate 1 *and* gate 3. Tokenisation is L's; entity identity is M's, and it is what P's bindings consume.
- **"Detect contradictions"** appears under gate 3 while P also detects them. The split that already works: within one sentence it is M's sense conflict; across turns it is P's predication. Two names, two gates, no overlap.

## A2.5 — What the art gets exactly right

- **Chained, enriched artifacts passed forward.** This is A1's chain, and it is precisely the part `src/` lacks: every stage is handed raw text and re-tokenises it.
- **Scoped failure.** A gate's failure means *that property* failed, not that the item is worthless — which is why `undecidable` and `hold` belong in the design.
- **Seals and an append-only audit at every stage.**
- **Two outputs, both auditable:** a verified response, or a quarantine notice naming the reason and the policy.

## A2.6 — Not in v1

Multimodal input. If L must accept image or voice, that is a separate input layer with its own question and its own gate — not extra responsibilities inside the lexical gate. The art lists it as input because the art is the whole product; the contract is the v1 entry path, and it is text.

---

*Addendum, not an edit. The art is the architect's; the reconciliation with the tree, the two collisions, the options and the recommendation are the specialist's.*
