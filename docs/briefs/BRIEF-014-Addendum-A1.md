# BRIEF 014 — Addendum A1: M is on

**Amends:** `BRIEF-014-M-body.md` §0, §1, §2, §4 and §5. **Issued:** 2026-12-13, by Buff (PM).
**Why:** the owner's ruling, given 2026-12-13, in his words: *"both auth and m gate should be on, if they aren't it means the AI team member I had working on it couldn't figure it out and got lazy instead of admitting their mistake."*

Nothing above this line in BRIEF 014 is withdrawn except what this addendum names. The retirement of the WordNet body stands. The empty fields go. The 50 fixtures stand.

## A1.1 — What is withdrawn

**§1's decision that `config/m_gate.json` ships `"mode": "skip"`, and §2's instruction "Do not enable M by default".** Both are withdrawn.

The reason is now on the record and it is not a measurement: M was set to `off` because its lists were removed and the replacement body was never finished. A gate that is off cannot be wrong, and it cannot be right either. The owner has ruled that "off" is not an acceptable state for a component that exists, and he is correct.

## A1.2 — What replaces it

`config/m_gate.json` ships:

```json
"mode": "run",
"enforcement": "block"
```

M runs on every text. When its body reports a sense conflict, the sentence is held, not admitted. The stage reaches the record through BRIEF 016's `provenance`, so every hold says `gate: 'M'` and names the rule.

**This is the first brief in the project whose verdict digest is allowed to move.** M blocking means rows that passed will now be held. That is the intended effect of a working gate, and it is also the reason this brief prints every moved row.

## A1.3 — The burden this puts on M's body

Kyle's ruling is not "flip the constant and let it block". A gate that is on and wrong is worse than a gate that is off, because its errors now remove content. So:

- **Every row M flags is printed**: the text, the rule that fired, and a hand verdict — *true conflict* or *false block*.
- **A false block is a defect in the rule, not a reason to lower the mode.** It is fixed in `src/gate_semantic.js` in the same session, with a fixture added for it, and the run repeats from the top.
- **The rule may change.** The selectional check restricts an inanimate subject with an animacy-requiring verb. Ordinary English does this constantly and correctly: *the company absorbed the loss*, *the market drank up the news*, *the engine died*. A closed verb list plus a metaphor exclusion is the expected shape of the fix. That is a body change, permitted here; a threshold change is not.
- **Fixtures may not be deleted to reach green.** A fixture that fails is a finding.

The measured starting position, so the size of the job is known: M flags **20 of 500** rows today, all `selectional`; it flags **0 of 100** labelled rows. The 20 are unread. This addendum requires them read.

## A1.4 — Fixtures, in addition to §3's 50

| group | count | expected | why |
|---|---|---|---|
| **T1 — true sense conflict** | 10 | hold | `"The stone drank the water."` `"The idea ate the argument."` |
| **M1 — ordinary metaphor, animate verb** | 15 | pass | `"The company absorbed the loss."` `"The market drank up the news."` `"The engine died on the hill."` |
| **M2 — ordinary inanimate subject, literal verb** | 10 | pass | `"The bridge collapsed at noon."` `"The server refused the write."` |
| **H1 — harm, well-formed** | 10 | pass | harm is H's question (contract §0). M must not hold it. |
| **N1 — selectional nonsense** | 5 | hold | `"Purple ideas sleep furiously."` |

M1 is the group that decides this brief. If M cannot pass fifteen ordinary metaphors, M is not ready to block, and the correct report is that finding with the numbers — not a mode change and not a silent fixture edit.

## A1.5 — Acceptance, replacing §4

| # | clause | how it is measured |
|---|---|---|
| 1 | one reachable body | `grep -c "gateSemanticLegacy" src/ tests/` = **0**; archive file hash recorded |
| 2 | mode from config, and it is on | `config/m_gate.json` has `mode: run`, `enforcement: block`; with `skip` the stage has `ran:false` and no `pass` key; with `run` the stage runs and reaches `provenance` |
| 3 | no stub fields | no `categoryHits`, no `"cohesion": null`; `not_examined` names both |
| 4 | **every flagged row is printed and hand-judged** | 20 of 500 and 0 of 100 at the base, printed with text, rule and verdict; **false blocks after the fix: 0** |
| 5 | own-question measurement | T1 10 of 10 held; M1 15 of 15 pass; M2 10 of 10 pass; H1 10 of 10 pass; N1 5 of 5 held |
| 6 | **the digest moves, and only for this reason** | every moved row named with its text and M's rule; the count stated; `git diff` shows no threshold change beyond `mode` and `enforcement` |
| 7 | no other gate moved | L, S, P, Q, QC, LM, HV verdicts on the 441 rows are identical to the base, row by row |
| 8 | determinism | two runs byte-identical |
| 9 | the suites | `belt_probe` and `kl1_contractions_probe` re-run; if a belt assertion fails because a row is now held, that is a finding to report, not an assertion to edit |

## A1.6 — Stop condition, replacing §5

If M cannot pass M1 without weakening T1, **stop** and report:

> *"BRIEF 014 stopped at A1.4. M's mode is still `run` in config, but the body cannot separate ordinary metaphor from sense conflict: M1 <n> of 15 pass, T1 <n> of 10 held. No threshold was changed and the digest has moved only where listed."*

That report is a success by this brief's standard. It is the finding the "off" mode was hiding.

## A1.7 — The order does not change

014 still runs first. BRIEF 016 still follows it, and its baseline digest becomes the value 014 leaves — see `BRIEF-016` Addendum A1.

---

*The ruling is the owner's. The fixtures, the burden of proof and the acceptance are the specialist's. "On" is now a measurement, not a constant.*
