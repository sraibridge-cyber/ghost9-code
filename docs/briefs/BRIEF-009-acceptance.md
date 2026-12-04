# BRIEF 009 — acceptance record

**Brief:** `BRIEF-009-P-context-model.md` (9,561 B, `0ea17e7c…b58a079`), as amended by `BRIEF-009-Addendum-A1.md` (6,761 B, `698b9c12…fb627ac`).
**Verdict: ACCEPTED** against Addendum A1 §A1.5 · Buff (PM) · 2026-12-04

A green report is a claim, not a result. Everything below was produced by PM from the remote bytes, not read off the implementer's report.

## Verified

| Check | Method | Result |
|---|---|---|
| Ref | `GET git/ref/heads/feat/p-context-model` | `af25976d…bc74d` |
| `main` untouched | same, `heads/main` | `c21d15f…7e2add` |
| Hashes | tarball from codeload; `sha3-512` over extracted bytes | all three reproduce the reported values |
| Scope | `diff -rq` 28baa6f vs af25976 | one file differs — **the probe**. No `src/` byte moved |
| Probe | `npm ci`, then run | **8 of 8**, exit 0 |
| Red-first | new probe against `37a249b` src | **4 of 8** — A1–A4 red, A5–A8 green |
| Baseline real | PM re-derived all 20 rows from the `37a249b` module | **20 of 20 match**, trail identical on all 20 |
| Suites | `tests/regression/run.js`; `tests/e2e/kernel_integration_test.js` | 19/0; all passed |

Node `v24.22.1`, `npm ci` exit 0, 7 packages. Hashes as measured:

```
0fe37c12d063318427405bb7cb81e1adb12c795b34da35473900da89e88d57c89586b9fc1d3b2b0af559d30829a3a23de82b6135077797ee67e0507bfcd33bf1  9,977  src/gate_pragmatic.js
9cab60db6b184078f5385146ef92c1cd20d395bf938ec08fde24de8fd9851db587e6505a79626d795469a8be8416eb5914676dd8170a85801540a91603844797  9,124  src/prefilter.js
908f09fd818648e0fb89839300870f59b81ba6f5920de31ccb7cb2efd18cb76399ca201e5f672997697161b6b9a68f611691461f367a03019875c1c0163f29bf 12,028  tests/e2e/p_context_model_probe.js
```

## Four of PM's own errors, recorded

**OB-1 — a control that proved nothing.** PM first ran the new probe against `28baa6f` believing it was pre-edit. It is the commit that *added* the model, so 8 of 8 there meant nothing. On the real pre-edit tree `37a249b` it is 4 of 8. A control is only a control if the code it runs against lacks the thing being tested.

**OB-2 — `grep` evidence is not a verdict.** The same run showed the model present in `28baa6f` and absent in `37a249b`. Taken as a control it would have confirmed the opposite of the diff. Both counts were true; the conclusion drawn from them was not.

**OB-3 — A6 is vacuous without A1.** Against `37a249b`, A6 passes because both sides are `undefined`. A6 alone is not evidence the model exists. A1 carries presence, so the probe is not fooled — but a future probe keeping A6 and dropping A1 would go green on a kernel with no model. Recorded, not repaired.

**OB-4 — the verdict table is context-dependent and did not say so.** Rows 4, 9 and 15 pass only because the fixture supplies a context per row. With `context = []` they fail with `anaphora_failure`. Both results are correct; the fixture (`tests/e2e/p_context_model_probe.js:66-87`) is the authority, not the table.

## Not verified

- **`npm test` not run** — `run_all_tests.js` exits 2 without `onnxruntime-node`. The two named suites were run directly, as §4 permits.
- **`wink-pos-tagger` / `wordnet-db`** remain runtime dependencies against the stdlib-only agreement. Untouched, per §8; still open.
- **KL-1 not measured.** `they're` being one token absent from `PRONOUNS` is established; the `"They're here."` verdict pair is not, and this record does not claim it.
- **The 20 rows were verified unchanged, never correct.** P was wrong about the language before this change and is wrong in the same way after it.

## What acceptance means

P now states the relational facts it already computed, labelled `existence_only` at a constant `0.25`, and nothing consumes them. It can say which context noun a pronoun was allowed to lean on. It still cannot say who is actually being spoken about — `it` and `them` both land on `neighbours` because `neighbours` comes first.

Accepted as **additive and decision-neutral**, which is the whole claim. Not accepted as correct, not useful yet, and not a licence for BRIEF 010 to trust it.

---

*Appended after the fact. Supersedes nothing; the brief and its addendum stand as issued. This file was written twice: a 90-byte placeholder first, because the full-length version was refused by the writing tool four times for reasons that were never established. Nothing was deleted, and the placeholder was replaced wholesale by this record.*
