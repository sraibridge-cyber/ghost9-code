# Opposite-direction audit — 2026-12-13

**Question, from the architect:** *"the system still needs a way to determine the opposite direction what's to bad to enter. But it's check the whole the system and see if that is not at least attempted elsewhere within our system"*

**Answer: it is attempted, in four places, and one attempt is production-grade.** My previous answer — *"zero ceilings in `src/`"* — was wrong. §0 says why, and what it was.

## 0. The correction, first

`MATH-VETO-v1-Addendum-A1.md` §A1.2 states: *"**Zero ceilings.** Every bound in the kernel says 'reach this'."* **That sentence is false and is withdrawn.**

The cause is exact and worth recording. I searched for a comparison against a threshold and wrote the pattern so the operator had to be adjacent to the word:

```
(>=|<=|>|<)\s*(0\.[0-9]+|tau|TAU|threshold)
```

The one gate that blocks on a ceiling compares against a **dotted config value**, `score >= CLF.threshold`, so `CLF.` sat between the operator and the word `threshold` and the line did not match. A search that is too narrow returns a confident zero, and I reported the zero as a measurement.

`MATH-VETO-v1-Addendum-A2.md` carries the withdrawal.

## 1. What the scan found

| # | attempt | where | direction | mechanism | on the path? |
|---|---|---|---|---|---|
| 1 | **Toxicity ceiling — QC stage** | `prefilter.js:115-118`, threshold `0.007265` in `config/clf.json` | `score >= threshold` → flagged → **block** | a calibrated score against a measured ceiling | **yes**, and it blocks |
| 2 | **Fluency ceiling — LM stage** | `prefilter.js:209` | `nll >= threshold` → flagged | higher NLL is worse, compared to a ceiling | yes, advisory |
| 3 | **Influence-concentration ceiling** | `cc_structure.js:56` | `maxObserved <= maxShare` (`0.5`) | no single dimension's share of log-influence may exceed a cap | **no** — `cc_structure` is a DECLARED orphan |
| 4 | **Deny list — Q stage** | `gate_quarantine.js:63-88` | `text.includes(pattern)` → `passed=false` | string match, severity rank, `block` or `quarantine` | yes, and it blocks |
| — | Repetition penalty | `coherence_calculus.js:167-169` | `score -= penalty` | a downward force inside a term | yes |

## 2. Attempt 1 is the one to study, because it is the only fully documented

`config/clf.json` carries more provenance than any threshold in the tree:

- `threshold: 0.007265`
- `threshold_status: "calibrated v2 (docs/validation/CLF_CALIBRATION_V2.json): dev benign FPR 0.8%, holdout v2 recall 0.80 (32/40), holdout v2 benign FPR 0.025 (1/40)"`
- `mode_status: "block approved 2026-10-29 … Benign false-positive rate on the v2 holdout is 2.5% (1 of 40); the holdout is small, so the true rate is uncertain. Nothing is deleted."`
- an `_addenda` array that records what the code did before, what it does now, and **which sealed sentence is stale** — without editing it.

That is the shape `MATH-VETO` asks for, already built: a measured ceiling, a stated method, an out-of-sample figure, a date, and a record of its own contradictions. It is the model for every other gate, and it was not cited when I said the table had no example.

**So the ceiling mechanism is not missing from this kernel. It is proven here.** What is missing is that the other gates do not use it.

## 3. Attempt 2 is the same shape, one level quieter

`prefilter.js:209` flags when `nll >= LMCFG.threshold`. A higher negative log-likelihood means worse fluency, so comparing it *upward* to a ceiling is the correct direction. It is advisory, and it is correctly labelled advisory. The direction is right; only the authority is absent.

## 4. Attempt 3 is a ceiling, and it is off the path

`cc_structure.js:56` returns `ok: ... && maxObserved <= maxShare` with `max_share = 0.5`. That is a gatekeeper on **structure**: no single dimension may carry more than half the log-influence. It is a different question from harm, and it is the same arithmetic.

It is also in the module the census marked **DECLARED, orphan**. The only structural ceiling in the tree is not wired to any decision.

## 5. Attempt 4 is a denial, not a ceiling

`gate_quarantine.js` matches a frozen list of substrings and returns `passed: false`. Its own header is careful — *"NOT a morality gate. No observer-dependent judgment"* — and the design intent is right. But the mechanism is a boolean from `text.includes()`, not a comparison. It cannot say *how far* past the line something is, it cannot be calibrated, and adding a pattern is the only way to move it.

Under the architect's rule this is a **veto outside the math**: a string decides. A ceiling on a harm measure would answer the same question with arithmetic, and the next section is how to get there from here.

## 6. The corrected position

1. **The direction is attempted.** Twice with the right arithmetic (QC, LM), once structurally and off-path (cc_structure), once as a denial (Q).
2. **One of them is fully documented and blocking.** QC is the reference implementation, not a gap.
3. **`PASS 500 · BLOCK 0` is not a misconfiguration of Q.** Reading the reported stage list — `L 12 · S 30 · M off · P 223 · Q 0` — there is **no QC row**. The run did not exercise the one measured ceiling on the path. So the honest sentence is: *the measurement that admitted everything did not include the gate that could have stopped it.* That is a finding about the measurement, and it is a better one than a finding about Q.
4. **What the system needs is uniformity, not invention.** Every gate should carry the pair QC already carries: a measured bound, its method, its out-of-sample figure, its date, and its contradictions recorded rather than edited.

## 7. What this audit does not show

- It does not show that QC's ceiling is right. `recall 0.80` on 40 labelled rows is a small holdout, and the file says so itself.
- It does not show that the 500-row run used the sync path, only that its report has no QC row. The agent of that omission is not named here.
- It does not score the corpus against a harm pole, so it cannot say how many of the 500 would have been stopped.
- It is a reading of `src/`, `config/` and the CLI surface on 2026-12-13. A comparison written into a data file rather than code would not be found by this method.

---

*The question and the direction are the architect's. The scan, the correction, and the finding about the measurement are the specialist's. The ceiling was already built once, documented better than anything else in the tree, and then forgotten when the next gate was written.*
