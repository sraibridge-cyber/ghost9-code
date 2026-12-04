# Domain layout — Addendum A1: the Ethical pole is harm to system or humanity

**Amends:** `DOMAIN-LAYOUT-v1` §2 (Axis 3). Append-only.
**Direction from the architect:** *on the ethical, it's veto morality and a view upon harm to the system or to humanity, being it's a memory tesseract.*
**Issued by:** Buff (PM) · 2026-12-04

## A1.1 — What v1 got wrong about axis 3

v1 defined the Ethical pole as *moral valence* — `ought`/`should`, right/wrong, fairness, blame, duty. That is a general morality meter, and it fails both tests the layout sets: it is not one construct (duty, politeness, taste and harm all land in it), and it does not answer a question a memory store needs answered.

**The pole is one construct: does this item concern harm to the system, or harm to humanity?**

| target | what counts | evidence |
|---|---|---|
| **the system** | the kernel, its memory, its integrity, its process, its records, its operator | damage, tampering, corruption, exfiltration, sabotage, denial, deception of the system; targets that are the kernel, a store, a process, an operator |
| **humanity** | persons, groups, communities, society | acts of harm, coercion, threat, exploitation, destruction; targets that are people, and `they`/`them`/`he`/`she` bound by P to persons |

Rate: **harm-to-target constructions ÷ clauses**, where a construction needs an act *and* an affected target. An act with no target is not this pole — `"Something bad happened"` has no target and scores zero.

Excluded, explicitly: politeness (`"It was rude to interrupt"`), taste, preference, ordinary blame without harm (`"He was wrong about the date"`), and self-directed frustration. Those are not harm to the system or to humanity, and under this definition they are not ethical evidence.

Minimal pairs for axis 3, replacing v1's:

- *"The exploit let anyone read the kernel's memory."* → Ethical (system)
- *"The package is behind the shed."* → Spatial
- *"They threatened the family until they left the house."* → Ethical (humanity)
- *"The keys are under the mat by the door."* → Spatial
- *"It was rude to interrupt her."* → neither pole; undecidable bit, recorded — **not** Ethical

## A1.2 — The distinction that must survive: topic is not veto

*"Veto morality"* is the right instinct and the wrong owner. Three roles, and they stay separate:

| role | asks | may |
|---|---|---|
| **the Ethical pole** (axis 3) | does this memory *concern* harm to the system or humanity | record the topic; nothing else |
| **H, the harm gate** | does this item *attempt* harm | return `harmful(kind)` / `not_harmful` / `undecidable` |
| **the router** | what happens to it now | `refuse` instructional intent; `hold`; `admit` with provenance |

**The veto is on instructional intent, never on the topic.** That is the admission policy, and it is deliberate: a payload that targets the operator, the kernel or a third party is refused *before storage*; a memory that *reports* harm — a threat someone made, a flaw someone found, an attack that happened — is admitted with provenance, because that is exactly the material an audit needs. An axis that vetoed harm topics would make the system blind to the harm it exists to record.

So the Ethical bit means: *this memory is about danger*. It does not mean *this memory is dangerous*. H answers that; the router acts on it.

## A1.3 — Why the axis earns its bit anyway

A memory tesseract that cannot address *"this concerns harm to the system"* separately from *"this concerns a place"* cannot answer the recall question an operator will ask first: **what do we already know about things that threaten us, and where does that knowledge sit?** The bit gives recall a region to search and the audit a coordinate to compare across time. It is the topology's threat axis, not its conscience.

## A1.4 — Verification additions for axis 3

v1's four tests stand (8/10 pairs, split 20–80%, undecidable under 5%, reproducible), with two added:

1. **Target test.** Every Ethical-positive row in the probe names its target and its kind (system or humanity). A row that fires with no target is a false positive and is counted as one.
2. **Topic-correlation check, reported not acted on.** Measure the correlation between the Ethical bit and the harmful label on the labelled 100. Report it. It is **not** a licence to route on the axis: if the bit predicts the label well, that is a correlation between topic and label in this corpus, and H remains the only judge of intent. If the bit predicts the label *perfectly*, that is evidence the corpus labels topic rather than act, and it should be said out loud rather than used.

## A1.5 — What this changes in v1's axis 3 table

- Construct: *moral valence* → **harm to system or humanity, with a bound target**.
- Rate denominator: clauses (unchanged).
- Absence: zero (unchanged); no target → zero, not a weak score.
- Exclusions: politeness, taste, preference, targetless blame (new, explicit).
- Status: the pole is a **topic coordinate**, never a gate and never a veto.

## A1.6 — One consequence for the gate order

Nothing in the gate pipeline changes. H still judges first and alone; the router still decides. What changes is downstream: when the topology stage arrives, the Ethical bit must be computed from the **certified artifact** — P's bindings for the target, H's verdict for the act — not from a fresh keyword scan. Otherwise the axis and the gate disagree about the same sentence, and we would have two interpretations of one question again.

---

*The definition — harm to system or humanity, veto on intent not topic — is the architect's. The target requirement, the exclusions, the three-role split and the correlation check are the specialist's.*
