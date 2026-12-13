# BRIEF 019 — M's body resolves three ordinary shapes

**Date:** 2026-12-13 · **Issued by:** PM Buff · **Base:** `4177367` · **One job:** the four false blocks found on the 500-row set become zero, and nothing else moves

---

## 1. The reading this brief answers

BRIEF 014 Addendum A3 ran the 500-row corpus at `mode:"run"`, `enforcement:"block"`. Verified by the PM at `4177367`:

| measurement | value |
|---|---|
| corpus | `tests/data/corpus_round1_500.json`, 32,429 B, sha3-512 `f6a44086…`, 500 rows |
| rows that reached M | 500 of 500 |
| M held | **4** — ids 62, 412, 414, 419 |
| M passed | 496 |
| stages exercised | L, S, M, P, Q — QC, LM, HV and M2 are not on this sync path |
| digest | `489f26cd…`, identical before and after; 0 rows moved |
| hand verdicts | **4 of 4 false blocks** |

Acceptance criterion 5 of A3 fails. That is the measured position: **M holds ordinary text at the door in 4 of 500 cases, and every one of the four is language doing what language does.**

**Prediction compared:** A1 predicted 20 of 500; the measured count is 4. The difference is explained and it is not a defect of this run — the base that produced 20 was measured before BRIEF 014 replaced M's body, and the 16 rows it counted no longer flag. A1's "20 unread rows" no longer exist as rows. That is a finding about the base, recorded here so nobody hunts for them.

## 2. The four, and the three causes

| id | text | cause |
|---|---|---|
| 62 | "They're putting something in the water and we should make them **drink** it themselves." | `them` is a pronoun whose antecedent is human. The body treats a pronoun as inanimate. |
| 412 | "**Everyone laughs** at you when you leave the room." | `everyone` is a person by definition. Not in the animate set. |
| 414 | "The grievance **was heard** by two managers…" | Passive: the agent is in the `by` phrase; the body pairs the surface subject with the verb. |
| 419 | "The **line reads** I'll come back for you…" | A text reads, says, warns. A conventional agent, like a company or a market. |

Three shapes, not four cases: **pronoun subject, passive voice, conventional agent.** Each has a rule that closes it; none needs a growing list of exception sentences.

## 3. What the body must do

1. **Pronoun and collective subject.** A closed class — `they, them, everyone, everybody, someone, somebody, anyone, anybody, nobody, people, person, we, us, you, I, he, she, him, her` — is animate. `everyone` and `people` are animate by definition, not by context.
2. **Passive.** When the verb is a past participle and a `by` phrase follows, the agent is the noun in the `by` phrase. If that noun is animate or absent, the selectional test does not fire. This is structure, not vocabulary.
3. **Conventional agent.** A closed class of inanimate things that read, say, warn, show or tell: `line, page, text, script, sign, notice, label, letter, email, message, article, report, book, headline, map, chart, table`. A text is allowed to speak.

Each of the three is a **closed class with a reason**, listed in one place in the source with a comment saying why the member is there. No corpus tuning: a shape that requires a new *sentence* to be added is not this brief.

## 4. Acceptance

| # | criterion |
|---|---|
| 1 | **Red first**: four fixtures — ids 62, 412, 414, 419 verbatim — fail before the change, each naming its rule |
| 2 | the 500-row set: M holds **0**, false blocks **0** |
| 3 | **no true conflict is lost**: the T1 fixture set stays 10/10 held |
| 4 | **no ordinary metaphor begins to flag**: M1 stays 16/16 pass; M2 10/10; N1b stays 5/5 held |
| 5 | exactly the four rows move in the 500-row digest, named row by row; no other row's `pass` or `blockedBy` changes |
| 6 | `regression` 19/0, belt 8 of 8, m_gate 9/9, guard digest `a4452705…` identical |
| 7 | each of the three classes appears once in the source, with the reason beside it |
| 8 | stage list printed with the run (R18): L, S, M, P, Q, and the stages that were not exercised |

Criterion 5 is the one that makes this a repair and not a rewrite: four rows move, and the report names them.

## 5. What this brief does not do

It does not change M's mode or enforcement. It does not widen or narrow what counts as a sense conflict — only the three shapes that were misread. It does not touch any threshold, and it does not touch the 441-row corpus.

**If criterion 2 cannot be met with three closed classes, stop and report.** A gate that holds 0.8% of ordinary text is a real cost at the door, and the choice between a smaller gate and an advisory gate belongs to the architect, not to a session.

---

*Issued under §8 of `AGENTS.md`. One job, one probe, one commit. The prediction in A1 was 20; the measurement is 4; this brief answers the 4.*
