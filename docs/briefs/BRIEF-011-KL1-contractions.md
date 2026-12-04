# BRIEF 011 — KL-1: a contraction must tokenise as its words

**Repo:** `sraibridge-cyber/ghost9-code` · **Branch:** `fix/kl1-contractions` off `af25976`
**Model:** whatever the picker offers; this is one function and a probe. **Hours:** 1 session, 0 h if unmetered.
**Issued by:** Buff (PM) · 2026-12-04 · **Supersedes:** nothing · **Amends BRIEF 009's A2 by finally satisfying it**

## 0. What is broken, measured not asserted

`"They are here."` and `"They're here."` are the same content. Today they get opposite verdicts, measured on `af25976`:

```
"They are here."   fail   [{"type":"anaphora_failure","detail":"Pronoun \"they\" with no context"}]
"They're here."    pass   []
```

Ten pairs, same claim each time, one apostrophe between them (`work/kl1_measure.js`, results in `work/kl1-results.json`):

| Contraction | Plain | Verdicts |
|---|---|---|
| They're here. | They are here. | **pass / fail** |
| It's done. | It is done. | **pass / fail** |
| They've left. | They have left. | **pass / fail** |
| He's gone. | He is gone. | **pass / fail** |
| She's here. | She is here. | **pass / fail** |
| It's over. | It is over. | **pass / fail** |
| We're ready. | We are ready. | pass / pass |
| I'm tired. | I am tired. | pass / pass |
| You're late. | You are late. | pass / pass |
| We've won. | We have won. | pass / pass |

**6 of 10 asymmetric.** Cause: `tokenize()` strips only `[.,;:!?]` and splits on whitespace, so `they're` survives as one token; `PRONOUNS` contains `they`, not `they're`, so P never examines it. The four symmetric rows are symmetric for the wrong reason — `we`, `I` and `you` are not in `PRONOUNS` either (see §4).

## 1. Scope

**In:**

| Path | Change |
|---|---|
| `src/gate_pragmatic.js` | `tokenize()` expands contractions to their constituent words **before** any caller sees the tokens. Sentinel tokens such as `it's` → `it` `is`. |
| `tests/e2e/kl1_contractions_probe.js` | **new.** Failing first. |

**Out — do not do these:**

- **Do not add clitic forms to `PRONOUNS`.** That was the remedy refused in Addendum A1: it changes decisions at the list rather than at the spelling, and leaves `they're` a single opaque token for everything else.
- **Do not expand contractions inside `buildContextModel` only.** That reports a resolution the check never examined — a value supplied where a measurement was owed.
- **Do not add first or second person to `PRONOUNS`.** See §4. It is a separate question and not this brief's.
- No change to any pattern, threshold, config, `ORDER`, `DEFAULT_MODE`, Q, CC, or the face. No dependency. No new file beyond the probe.

## 2. Why `tokenize()` and not the check

`tokenize()` has exactly three consumers in `gate_pragmatic.js` — `getContextNouns` (45), `extractProperties` (53), and the gate entry (248). Every check and the published `contextModel` are downstream of it. Fixing the spelling there means the check and the model move together or not at all, which is the only way the model can honestly report what the check saw. `gate_lexical.js` has its own separate `tokenize()` at line 72 and is **not** touched.

## 3. The contraction table

The expansion is data, not code paths, and it lives in one place:

```
they're → they are      we're  → we are      it's  → it is
they've → they have     we've  → we have     he's  → he is
I'm     → I am          you're → you are     she's → she is
```

Rules: case-insensitive on the way in (the tokeniser already lowercases); apostrophe forms only, no `’`/`'` normalisation beyond what the input already does — if the probe needs both quote characters, that is part of the change and must be stated; an unknown contraction is left as one token rather than guessed.

## 4. Deliberately not in scope: first and second person

`PRONOUNS` holds ten third-person tokens. `we`, `I`, `you`, `me`, `us`, `my`, `our` are absent, which is why `We are ready.` passes. That is a design question, not this bug: first and second person point at the participants, who are present, so they do not need an antecedent in the text. Deciding that explicitly belongs to **P-REF** in `P-SUBGATE-SCOPE-v1`, with a measurement. This brief neither adds them nor claims the current behaviour is right.

## 5. Failing test first

`tests/e2e/kl1_contractions_probe.js`, stdlib plus repo modules. Six assertions:

1. **Pair identity.** All ten pairs return identical `passed` and identical `violations`. Red today: 6 differ.
2. **Tokens.** `tokenize("They're here.")` equals `["they","are","here"]`. Red today.
3. **The model sees it.** With context `["The neighbours were blamed for the fires."]`, `"They're behind the fires."` records a `they` resolution. Red today: `resolutions` is `[]` for that sentence.
4. **Unknown contractions unchanged.** A token like `y'all` is not split and does not crash; `tokenize` returns it whole.
5. **Verdicts elsewhere.** The 20-row baseline in `tests/e2e/p_context_model_probe.js` is re-run: every row identical **except** where a contraction explains the change, and that exception must be named in the report with its before/after.
6. **Determinism.** Two runs, `JSON.stringify` identical.

## 6. Definition of done

- Probe: 6 of 6, red shown first, `src/` hashes before and after.
- Asymmetry: **10 of 10 pairs identical**, 0 asymmetric.
- `p_context_model_probe.js` still 8 of 8.
- `tests/regression/run.js` 19 passed 0 failed; `tests/e2e/kernel_integration_test.js` all passed.
- `git diff --stat` limited to the two files.

## 7. Negative-result protocol

If any verdict changes that a contraction does not explain, **stop** and report it:

> *"BRIEF 011 stopped at <step>. Contractions still tokenise as single tokens; P's verdicts are unchanged outside the pairs. No pattern, threshold or config was touched."*

Do not fix the side effect by editing the check, the list, or the baseline. A row that moves for a reason we cannot name is the finding, not the obstacle.

## 8. Sovereignty check

One lookup table and one regex-free split, Node standard library only, no dependency, no network, deterministic. ✅

---

## Appendix — the P scope test this brief was written after

`P-SUBGATE-SCOPE-v1` §7 says the five-way split is wrong if no labelled row distinguishes the five questions. Measured on the only labelled corpus we have (100 rows, `work/p_subgate_results.js`):

- **fires: none 53, exactly one 31, two or more 16**
- per question: **P-REF 47, P-EXI 16, P-PRED 0, P-ORD 0, P-DIS 0**
- harmful rows 28: 16 fired, 12 silent. benign rows 58: 26 fired, 32 silent.
- all 16 multi-fire rows fire P-REF and P-EXI together, and in each case P-EXI fires on the same missing context (a possessive), not on an independent question.

**Verdict: the split is neither confirmed nor falsified by this corpus, and it cannot be.** Three sub-gates never fire because isolated sentences carry no event list, no predication history and no prior claim — the corpus structurally disables the questions they ask. What the test does establish is that with no context P is a pronoun detector: every fire is "reference with nothing to refer to". That is a routing problem (hold, not fail) before it is a separation problem, and routing is Q's, not P's.
