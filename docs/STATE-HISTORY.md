# State history — rev 7 to rev 20

**This file is append-only.** It holds the dated revision sections split out of `docs/STATE.md` on 2026-12-13, when the live page reached 45,608 B and a one-line correction required rewriting the whole file. Sections are numbered exactly as they were; `STATE §13` still means this §13. Nothing here is edited. New revisions are added to the end of this file **and** summarised in the live page.

---

## 7. Rev 7 — what changed on 2026-12-05

- Code Buff's verification pass found A1.1's replacement assertion unsatisfiable for the same reason as the assertion it replaced. **A1.1 is withdrawn; A2 issued.**
- Measured on 441 in-repo rows: L and P arrays differ on 79 rows; 24 contraction units yield 48 tokens absent from every unit; 19 P tokens are absent from the surface entirely.
- The belt's rule changes from *one tokeniser on the path* to *one surface on the path, and every published token accounted for in it* — provenance instead of identity.
- The earlier diagnosis is corrected: the defect was never that several tokenisations exist. It was that several existed anonymously.
- STATE gains the rev 7 rule: an assertion that has never been shown red is not evidence.

## 8. Rev 8 — what changed on 2026-12-13

- Code Buff implemented 013 + A1 + A2 at `aaa276f`, red first, 8/8 green. The commit was on no remote at the time of writing, so every number in that report was written rather than issued. **A3 issued.**
- The freeze reproduces from remote bytes at `55e09e8`, both hash functions, three files. The line-count column did not reproduce and its convention was required.
- **A3.3 closed a hole Code Buff found in his own work:** P1 relates a stage's tokens to that stage's spans, so a stage publishing L's reading under P's lens passed it on every row.
- The count in §2 was corrected to two units: 19 occurrences on 17 rows.
- **A3's header is misdated.** It says 2026-12-05 and carries a commit timestamp of 2026-12-13; the PM wrote it on 2026-12-13. The text stands; sealed work is append-only.
- STATE gained the rev 8 rule: a commit is only as good as the ref that carries it.

## 9. Rev 9 — what changed on 2026-12-13

- **The branch reached the remote.** `feat/belt` @ `1ee7154`. The PM ran the probe from a clone: 7 of 8, all three controls rejected, digests identical.
- **P1.2 was withdrawn.** It required a forward partition; A2.3 gives both words of an expansion the unit's span. It failed on 24 units across 22 rows. **A4 issued**, replacing it with span groups and NC4.
- The line-count convention settled at 204/91/314, newline count.
- **L does not see digits.** 8 of 441 rows carry numbers L never tokenises.
- STATE gained the rev 9 rule: a rule that fails on the data is a finding about the rule until the data is shown to be wrong.

## 10. Rev 10 — what changed on 2026-12-13

- **The belt passed and was merged.** `b2a7835` gives `probe: 8 of 8`, P1 8085/8085, P1.1 441/441, P1.2′ 24 groups on 22 rows with 0 gaps, NC1–NC4 rejected, all three digests unmoved. Merged as `d289ec5` with `--no-ff`. Four suites re-run by the PM on the merged tree: 8 of 8, 6 of 6, 19/0, kernel complete.
- **A5 issued:** A4.4's example — `the` and `city` on one span — was rejected by P1, not by P1.2′, so it tested nothing. The isolating form is one unit published twice; the count case is `he`/`is`/`is`. A4.4's rule stands.
- **`fix/q-scope` is on the remote** at `29e9b0a`; rev 9 said unpushed. The branch was pushed; the record was stale.
- **`fix/screen-contract` and `feat/p-context-model` are 0 ahead** and need no merge. All four live merges are conflict-free against `main`.
- **The PM told the owner rev 10 was recorded when it was not.** No line existed. Code Buff found it by fetching `main`.
- Queue rewritten around four merge steps, M1–M4, with the system audit first.

## 11. Rev 11 — what changed on 2026-12-13

- **BRIEF 015 issued** (`bd4529e`, 7,214 B, sha3-512 `f44f1669…`). The audit is now a brief with pre-set acceptance, not a paragraph in a chat. R4 satisfied: it sits in `docs/briefs/` on `main` and its hash is in the M1 row.
- The pre-registered counts, measured by the PM at `d289ec5` before the brief existed: **36** modules in `src/` (top level, no subdirectories); `system_sanity`/`systemSanity` **0 hits** outside `archive/`; `|| 'STM'` **10 in `src/`**, **3 in `ui/`**. Agreement is not evidence; disagreement is a finding.
- The audit defines four statuses and allows a fifth answer, UNKNOWN, because a row that cannot be decided is a result and not a reason to write something that looks finished.
- Nothing else moved. `fix/q-scope` is still M2, the audit branch M3, the dead branches M4.

## 12. Rev 12 — what changed on 2026-12-13

- **BRIEF 015 accepted.** The PM re-fetched `main` at `6ba2678`: two files, 536 lines added, `src/` byte-identical to `d289ec5` in all 36 modules. The counts agree with the four pre-registered figures. Agreement is not evidence; nothing disagreed.
- **The census exposes three faults nobody had counted:** the belt artifact is built, sealed and dropped; `prefilter: 'pass'` states an admission verdict as a literal string; the kernel logs loopback while binding every interface. Each is a row in the disposition, not a repair.
- **Debt closure — rev 1 written.** Twenty orphan rows, four declared positions: **7 WIRE, 3 RETIRE, 10 DECLARED.** The census gains DECLARED, and the program's target is stated as four measurable numbers rather than as "clean".
- **BRIEF 016 issued** with `ran === (hash !== null)` as its invariant and A9 as its additive clause. It is the first brief that makes the entry path's readings reach the record, and it waits on 014 because both touch the same path.
- **A tenth finding, from the disposition:** `runLmStage` and `runHvStage` return early on `!pre.pass`, so an advisory P failure — 47 of 100 labelled rows, all absent context — silently deletes the LM and HV readings for those rows. Queued as D4. It is not fixed here, and it is the reason the label run needs D4 before it starts.
- **The order is stated, and convenience does not reorder it:** D1, D2, D3, D4, D5, D6, D7, then the 400 labels. Each is one session with its own red. A foundation built while the labels are being written is not a foundation.

## 13. Rev 13 — what changed on 2026-12-13

- **The owner ruled: auth on, M on.** His reason, recorded because the record owes the reason and not only the order: a component left off is a session that could not finish it and did not say so. Nothing in `src/` changed; two decisions did.
- **BRIEF 014 Addendum A1** withdraws `mode: skip`. M ships `mode: run`, `enforcement: block`. This is the first brief in the project permitted to move the verdict digest, and the permission is bounded: every moved row printed with its text and M's rule, every flagged row hand-judged, fifteen ordinary metaphors as the deciding group. A false block is fixed in the rule with a fixture, never in the mode.
- **BRIEF 017 issued.** The reason auth was never on is now a named line in a file rather than a silence: `auth.js:12` derives the token secret from a per-process random value, so the two doors cannot trust each other's tokens. One file, `0600`, shared; loopback by default; the kernel's log stops claiming a bind it does not use. The price is stated honestly in A8: every suite and script carries a token, and no test is exempt.
- **BRIEF 016 Addendum A1.** 016's M fixture and its baseline both move, because 014 runs before it. Its own rule does not: 016 changes no verdict.
- **The disposition addendum records the ruling** against rows 2 and 9 and corrects BRIEF 017's hash once, from `35c538b0…` to `d77c5cab…`. The PM's local copy said `auth.js:11`; the bytes on `main` say `12`, and the bytes on `main` are the record. The correction is named here rather than made silently.
- **What did not change:** the route count (7 WIRE, 3 RETIRE, 10 DECLARED), the order (D1, D2, D3, D4, D5, D6, D7), the 400 labels after D7, and every number in §2.
- **What is now owed and not done:** both briefs are issued and neither has run. Until they run, M is still off in code, the door is still open, and this page says so.

## 14. Rev 14 — what changed on 2026-12-13

- **The owner set the layer rule:** a threshold belongs to a layer, and both CC and SS have to show the same shape at every level. `LAYER-TAU-v1.md` is the answer: the CC operator does not change, only which terms and which τ; SS is chained by substitution, `SS₁ = SS₀ ∧ R₁ ∧ G₁`, so the parent's C is the child's SS.
- **The cost is stated in the design, not discovered later:** a layer that is declared and not evaluated makes every layer above it UNKNOWN. The memory layers therefore cannot be switched on silently, and the top of the chain will read UNKNOWN until they are built. That is the formula telling the truth.
- **The measurement that made the design honest:** there is no single θ. Ten stored values, three literals in `src/`, one derived value, two copies in the browser, and one fabricated default. The first draft of this document said "eleven"; the count was wrong, and the table is what caught it.
- **BRIEF 018 opens with a table that changes nothing.** It is a description or it is nothing. Its acceptance is that no verdict moves and no consumer changes; the module count moves 36 → 37 and must be declared in the census.
- **The open decision did not move:** which number each layer uses is still the owner's. The table holds his answer; it does not choose one.

## 15. Rev 15 — what changed on 2026-12-13

- **The owner's reminder makes the table three-valued, not two.** It is not "config" against "code". It is three provenance classes: what a measurement sets, what the system populates, and what the lead decides. Before this, the design said the table supplies "terms, weights and τ" as one kind of thing, and that was wrong.
- **The rule is enforceable and has controls.** Exactly one `empirical` field per layer, and it is the threshold. A fitted weight, a threshold with no dataset, and a target used as a boundary are each refused, each with a control that must fail first.
- **Y11 is resolved as a labelling problem, not a numerical one.** The operating threshold is fitted; the target is chosen and judges nothing. Both get a field and a class. Nothing is deleted and nothing is compared across rulers.
- **Two records are forced into the open:** the eight CC weights carry no author and no rationale, and are now class `lead` with `rationale: "unrecorded"`; and `0.9995` is a target, not a tier boundary.
- **The finding about v4 stands sharper:** the only legitimate fitted variable was fitted, and the score under it has no signal. Nothing about fitting the boundary again would change that.
- **Nothing in `src/` changed.** The table is still a design and a brief. The ten values are still where they were, and this page says so.

## 16. Rev 16 — what changed on 2026-12-13

- **Four of the owner's own documents were read for method, not for endorsement.** The v4 formal specification, the configuration guide, the 2026-07-09 Senior Report and the release-pipeline example. Each is hashed and copied; each is cited by section in the new document. Four further documents were listed and left unread, and the record says which and why.
- **The determination rule was not invented here — it was already written.** The Senior Report's variable table marks four fields "YOU", one "CALCULATED" and one "YOU (empirical)". The restatement of 2026-12-13 is the same rule, and the record now carries it in a form a builder can execute: nine rows, a class each, a required record each, and an order.
- **`HR` was a conflict between his own documents and was left open in that revision.** Writing it down was the point: a table that quietly preferred one reading would be deciding his question under a technical label. Rev 17 closes it.
- **The fractal claim is now arithmetic.** v4 §10 gives the parent formula and the flattened weights; §15.7 makes equality a conformance test. A17 is the first assertion in this program that can be run against existing code without changing it.
- **Two of A1's schema rows were too thin and are corrected.** Seven fields per term, and no stored aggregate. A1's three provenance classes stand.
- **One value is now understood differently.** `0.9430` is not just an uncalibrated threshold: it is a τ used as an illustration in his guide, promoted to a pass boundary in code. Nothing in the code distinguishes an example from a measurement, which is what the table exists to fix.
- **Nothing in `src/` changed.** Sixteen revisions, and the same ten values are still where they were.

## 17. Rev 17 — what changed on 2026-12-13

- **The mandate is recorded and it changed the output, not only the tone.** Two questions that the last three revisions left open — `HR`, and which layer is measured first — are now specialist calls with the reasoning on the page and one sentence naming what reopens each. The architect keeps the veto; he no longer keeps the homework.
- **`HR` is retired as a score, not deleted as an idea.** What it was reaching for — system-defined gates compared against human-defined `R` and `G`, on the same `μ` — survives as two gate results and one coherence value. That is already the table's shape.
- **The fractal claim stopped being a claim.** `1.76e-15` worst relative difference between nested and flat aggregation, measured on `coherence_calculus.js` as it ships. Four evaluations, two parents, real sentences.
- **A defect was found by a test written to confirm a belief.** The zero-weight guard. The test was built to show the nesting works; it did, and it also showed the guard asks the wrong question.
- **Six lessons are now written down with their costs.** Lost tests counted before they were lost; an example promoted to a boundary; a default carrying a verdict; a formula multiplying a verdict by a gate; a design withheld as a reveal; a validation claim wider than its set. Each becomes a rule this project already enforces, which is the useful form for a lesson.
- **The reference corrected itself, and that is inherited.** v4 §17 withdraws the universal-validation framing of the earlier report. The discipline in the later document is the part worth copying, and it is already this project's R11 in different words.
- **Nothing in `src/` changed.** Seventeen revisions; the same ten values; one new finding; one new measurement.

## 18. Rev 18 — what changed on 2026-12-13

- **The veto moved from a person to an arithmetic comparison, in the design.** The rule is testable because it is stated as a failure condition: a path that changes a verdict without a number comparison. Waivers are vetoes.
- **The search found the human override, and it was not in a protected place.** `/quarantine/release` with `override: true` writes `pass: true` as a literal and bypasses the prefilter (`ghost_face.js:255-260`, `:354-371`). Five other veto-holders were named with their lines: the disabled stage, the mode flip, the literal verdict, the invented `mu`, and — already correct — the model that may not decide.
- **Gates lose their editorial power and gain a configuration requirement.** Each becomes a layer with terms, weights and a measured τ. Until it has one, it holds rather than blocks. The hold queue becomes the visible price of an unconfigured gate.
- **One meaning changed, and it is stated rather than assumed:** at that revision, an absolute prohibition was called a scope exclusion. Rev 19 withdraws it.
- **Nothing in `src/` changed.** The rule awaits acceptance; §5 is the cost sheet.

## 19. Rev 19 — what changed on 2026-12-13

- **The architect corrected a claim I made, and the correction found a defect.** I said a prohibition is not a threshold. It is: a prohibition is the same comparison with the sign reversed. Withdrawn in full, and the withdrawal says which sentence was wrong.
- **The claim that followed was also wrong, and rev 20 withdraws it.** Rev 19 reported that the tree has no ceiling. It has one, on the path, and it blocks.
- **A band is now a legal gate shape.** Not every gate is a floor. The pragmatics stage has a measured two-sided failure — too little context, and too much — and only a band expresses both.
- **Memory became a disposition.** The chain ends in admission; nothing admits to memory. A single `UNKNOWN` holds at the link that could not decide.
- **Nothing in `src/` changed.** Nineteen revisions; the same ten thresholds.

## 20. Rev 20 — what changed on 2026-12-13

- **The architect's question saved the design from a comfortable answer.** He asked for a full check before accepting "the tree has no ceiling". The check found one that blocks, one that flags, one that is off the path, and one that is a denial.
- **The false zero is recorded with its cause**, because the method is what failed: a grep that cannot see a dotted name reports an empty tree. That is now a named hazard in the audit, not a lesson I keep to myself.
- **The best-documented number in the tree is a ceiling**, not a floor. `config/clf.json` carries a threshold, a calibration document, dev and holdout figures, a date, an approval, and an addenda record of its own contradictions. Every other gate owes that shape, and one of them can already be pointed at as the example.
- **The instrument is not missing its second half. It is missing its uniformity.** That is a smaller and more tractable problem, and it is the first time the second half has had a working reference in the same repository.
- **`PASS 500 · BLOCK 0` is now a finding about the measurement.** No QC row in the reported stages means the run did not include the gate that measures the top side.
- **The record was split, and the reason is permanence.** The live page reached 45,608 B, and a one-line correction meant rewriting all of it — which is how a record loses a line. Sections 7 onward now live here and only grow. Section numbers did not change.
- **Nothing in `src/` changed.** Twenty revisions; the same ten thresholds; one withdrawal; and one working example of the thing everyone said was absent.

## 21. Rev 21 — what changed on 2026-12-16

- **The record now has an address book and a routing rule.** `docs/MAP.md` (`fcea15f`, refreshed `43010c5`) lists nodes, edges, live numbers and the state of each. `AGENTS.md` §13 (`50066fc`) makes **R22** official: a claim goes to the asset that can prove it; the record keeps the address; the architect is the bridge between the two machines (R22.1); the map is refreshed, not remembered (R22.2). Where this page and MAP disagree about a live number, MAP says the address is right.
- **Rules since rev 20, all in `AGENTS.md`:** R19 and R20 (§11, `00c8573`), R21 (§12, `f3a5132`), R22 (§13, `50066fc`). R1–R22 stand.
- **Accepted since rev 20:** BRIEF 014 with A2–A4 and BRIEF 019 at `1fad652` (`ACCEPTANCE-019-2026-12-13`): M holds 0 of 500, belt 8/8, precision 36/36. BRIEF 020 Addendum A1 at `43010c5` (`ACCEPTANCE-020-2026-12-16`): harness `c49bf87`, merged `e1769f7`; PM reproduced the red at `7081e64` (8,064 ms, `timed out`), after 116 ms with the face's exit code and words; 19/0 on three clean runs.
- **Issued at `43010c5`:** **BRIEF 021** (`3345311280879b1a…`): the operator token has one fixed temp name, `src/auth.js:183-186`; the race reproduces under an 80 ms injected stall, 3 of 3 `ENOENT`; scope `src/auth.js` plus a probe. **BRIEF 022** (`9df71f55d59d328a…`): a held port that accepts TCP and never answers makes the harness hang; `localRequest` has no timeout; scope `tests/regression/run.js` only.
- **`src/` is unchanged since `1fad652`.** The ten thresholds are the same. Re-read at `50066fc`: `config/layers.json` and `src/layers.js` do not exist; `|| 'STM'` is 10 in `src/` and 3 in `ui/`; the human override still writes `pass: true` at `ghost_face.js:261-263`; the zero-weight guard is at `coherence_calculus.js:190`; `mu = 0.943` is still a default at `merkle_bonsai.js:35,119`.
- **The live page's stale lines were corrected at `50066fc`** (rev 21 of `docs/STATE.md`, `f47bef4`): the header names the tree, the queue carries 014, 019, 020 A1 accepted and 021, 022 issued, and the next actions read 021 → 022 → L1 (018) → D4–D7 → the 400 labels. `docs/MEMORY.md` was refreshed the same day (`4f98737`).
- **This section was appended after the live page's §8; the facts are the same.** `docs/STATE.md` §7 and `docs/MEMORY.md` §5 said rev 21 had "not yet been copied" into this file when it was written; that sentence is true only up to `4f98737`. The text stands; this section is the correction.
- **Nothing in `src/` changed.** Twenty-one revisions; the same ten thresholds.
