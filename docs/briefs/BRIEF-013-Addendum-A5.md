# BRIEF 013 — Addendum A5: A4.4's example is caught by the wrong rule

**Amends:** `BRIEF-013-Addendum-A4` (`d1beb6e`). A4.4 stands as a rule; its example does not. Append-only.
**Base:** `55e09e8`. **Merge under review:** `d289ec5` (parents `70af56e` + `b2a7835`).
**Model:** Freebuff 1.5. **Hours:** 0.3, PM, unmetered.
**Issued by:** Buff (PM) · 2026-12-13

---

## A5.1 — The example failed for a reason that has nothing to do with P1.2′

A4.4 told the specialist to publish `the` and `city` both on `[99,107)`. Measured on row 0, that pair is rejected by **P1**, not by P1.2′: neither token equals `hearings`, and `CONTRACTIONS["hearings"]` is undefined. A control that fails on a rule it was not written to test proves nothing about the rule it was written to test.

This is the same defect the addendum chain exists to prevent, and this time it is in a control the PM specified. Recorded as such.

## A5.2 — The isolating form

Publish the **same unit twice**: `hearings`, `hearings`, both on `[99,107)`.

- P1 accepts it, because each token equals the slice and no map is consulted.
- P1.2′ rejects it: a shared span with no `CONTRACTIONS` entry.

A second isolating case covers the count: `he`, `is`, `is` on `[57,61)` is accepted by P1 and rejected by P1.2′ because the group has three tokens where the map yields two.

## A5.3 — What NC4 must assert

NC4 asserts **both** forms — the map-less shared span and the wrong count — and **prints which rule caught each**. A control is named for the rule it must fail on; if the printout cannot say which rule rejected it, the control is not finished.

This is general, not local to NC4, and applies to every control issued from here: NC1, NC2, NC3 and NC4 each state the rule they isolate, and the probe prints the rule that caught the defect, not only the row.

## A5.4 — What stands

- A4.4's *rule* stands unchanged: sharing is permitted only where the map explains the group, with the exact words and the exact count.
- Code Buff's implementation is stronger than the addendum asked for and is accepted: NC4 asserts both forms and prints the catching rule.
- Measured at `b2a7835`, by the specialist and reproduced by the PM: `probe: 8 of 8`; P1 8,085/8,085; P1.1 441/441; P1.2′ 24 groups on 22 rows, all explained, 0 letter-or-digit gaps; NC1–NC4 rejected; verdict digest `a4452705…`, L token digest `08110e8a…`, P token digest `f3ee86e9…` unchanged.

## A5.5 — Order of work

No change to the probe is required by this addendum. A5 records what the shipped control actually tests, and fixes the example that future briefs copy.

---

*The wrong example is the PM's. The isolating form and the count case were found and measured by Code Buff.*
