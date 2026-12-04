# Brief and corpus manifest — rev 5

**This file is a live index, not a sealed artifact.** It is corrected in place when reality changes; the sealed briefs it points at are append-only. Every hash below was computed by **fetching the file back from `main`** and hashing those bytes.

Rev 2 — 2026-11-24. The sealed rev-1 files could not be moved into this repository byte-for-byte, so four of them are **re-issued here** instead. A re-issued file's hash is a fact about these bytes, not a claim about the old ones, and identity is established by reproduction where it matters.


Rev 5 — 2026-12-04. Corrects one row rev 4 published before the file with those bytes existed. Rev 4 listed the acceptance record as 6,369 B / `ba1a95f8…`, which was a draft the write tool refused four times; the file on `main` is 4,449 B / `ea10cec4…`. Rev 4’s row was wrong, and it is left in history where it can be read as the error it was. Nothing else in this index changed.

Rev 4 — 2026-12-04. Adds the two records BRIEF 009 produced: the addendum that corrected its own test, and the acceptance that verified the branch from the remote bytes. Nothing removed; rev 3 is unchanged in history.

Rev 3 — 2026-12-04. PM Buff, from a cloud chat with no clone: every file was fetched from `main` through the GitHub connection and each hash below was computed from those fetched bytes — the same method rev 2 states, not a shortcut around it. **Corrected in place; nothing removed.**

Rev 2 was behind reality and this revision says so instead of quietly tidying it: rev 2 did not list `BRIEF-005-impl-notes.md`, `BRIEF-006-impl-notes.md` or `BRIEF-008-C2b-q-scope.md`, and all three were already in `docs/briefs/` when rev 3 was written. The BRIEF-006-C3 row is left exactly as rev 2 wrote it because the file has not changed — and its hash below reproduces rev 2's `1c9ad67c…` exactly, which is the check that this revision hashes the same way the last one did.

## 1. Landed and verified

| Path | Bytes | SHA3-512 | Provenance |
|---|---|---|---|
| `audit/run_calibration.js` | 7,236 | `c75d66f4d9059a5fd669f508cd79a2f3dd012274ef579ee618929cb62477aaf73a54a8d8c29886a5bf7a6d9abfbc543c199fe0d62e8ad170beef286f2d92f975` | **byte-identical to rev 1** — same hash as the sealed original |
| `audit/corpus.js` | 14,188 | `3abffe1bbfc12ec9950eee7fba7f8493346ec4202b5d2ab79824c792c41c5f9378e428dfa6299cf38eb35071d1ea72ab0dedb301516a78dcfaef21e3d962b565` | rev 1 items carried over verbatim; +243 B provenance header. **22 of 22 item strings verified byte-identical**; items-only digest `582bd503b183cbf506482b9f623874d2` on both sides |
| `docs/briefs/BRIEF-006-C3-ccv4-measurement.md` | 16,019 | `1c9ad67c07e83e8470228a002222bc3e1e8ec81f1b548b066fbdf562db78c2e29b90292d80359edc4e18c1601f91eed041628c3c5026a4503a5b82c5e4290a5b` | rev 2: rev-1 body + Addendum 2 (reseal) |
| `docs/briefs/BRIEF-005-impl-notes.md` | 7,467 | `886d861210f914206843114e53a3a2fc073cfa395b289d5e97a546bf8223044a9386d1e8772862a6e72296b6751a0697ddea93b8f1da9090bb73c788f86315ad` | implemented C2a; **absent from rev 2**, added in rev 3 |
| `docs/briefs/BRIEF-006-impl-notes.md` | 10,178 | `df9b122092afe11830b790d3dfe4c603be12c1282844e34eb550e907d0c86ed74daa82ca455dc2d36d655147d6bd2eb2b54ec8ddcce1881f2dde8e8192bdb43c` | implemented C3; **absent from rev 2**, added in rev 3 |
| `docs/briefs/BRIEF-008-C2b-q-scope.md` | 9,257 | `66affecbd7b635e021cace5c3af01c0f21828661bc63dfb110afd40d91d4fa3c453c0e5b509364ad148471b06b133de3fce2e709d55a23218535bd38c659ea95` | issued 2026-11-25; **absent from rev 2**. The brief is on `main`; the work (`fix/q-scope` @ `29e9b0a`) is still unpushed, so the work is not |
| `docs/briefs/BRIEF-009-P-context-model.md` | 9,561 | `0ea17e7c5b2afa35a737ec79ed800fd5df3d44d17c371cade17e3c9d9da960f900a94b94f50f008a8cc42bed25244bece3137fc27315cedc186721159b58a079` | issued 2026-12-04, commit `37a249b`; P publishes a context model; additive, nothing consumes it |
| `docs/briefs/BRIEF-009-Addendum-A1.md` | 6,761 | `698b9c124ab933e556af4695ea97459af6a2ed686acedbdf7e219231a69da182046af6b04f41741d5f3a3becbd01a05388fae9dd6bef5771e9798fdfdfb627ac` | addendum, commit `c21d15f`. Amends section 2.2 and the shape example by naming them; the brief's own bytes are unchanged and re-hash to `0ea17e7c…` |
| `docs/briefs/BRIEF-009-acceptance.md` | 4,449 | `ea10cec425301b224e28ff4b5e7d0a31dc40cbef839bd78a8306b7a90b558877a3b8c96ec373e6389dbb692eb6a8188a7c661d2665c1684da4c616073f918c8e` | PM acceptance of 009 at `af25976`, verified from the remote tarball. **Short form:** a 6,369 B draft was refused by the write tool four times and never landed; this is the record that exists |

**What identity means for each.** The harness is byte-identical, so nothing is claimed. The corpus is not, and cannot be: its **items** are the only thing the numbers depend on, and they are provably identical, so the μ table must reproduce. If C3's §0 reproduction disagrees on any line, that disagreement is drift and must be reported, never absorbed.

## 2. Still outside the repo

**Verified 2026-12-04** by listing `docs/briefs/` on `main`: none of the files below are present, so this section still holds. They are listed, not deleted — a brief absent from the repo has not been filed yet, which is not the same as one that never existed.

| Path | Bytes | SHA3-512 | State |
|---|---|---|---|
| `BRIEF-005-C2a-screen-contract.md` | 16,287 | `f62c8e82d774c8d92f93bb90d270cfef53cd668fdeeec62e16a8f1a9b920190dd29592b07ee7bd2438fd24869aedd412626cf87b3023ed7ee40bf5bff6388075` | **readable as a document** (PM, `01a20b6c`). C2a can run from it. Not yet committed here. |
| `BRIEF-007-C5-system-sanity.md` | 8,035 | `a4ef3d99cedf7e90f218560186d56b4d4b3405a3626d1111955589831451f3146a9031d24a619f5224c232231711bd638807d0174d9934d87a57a516dcafa093` | not runnable yet; C5 waits on C2a. Re-issue when it is needed, not before. |
| `BRIEF-003-integration-test.md` (rev 1) | 7,414 | `3f8aacccc4a9cb29d6aaf8c928e3b501be588d1330524b3a7a1331fdf09a20ed581b2c4a02dbdec5c9aa4beed6422e53b65bf1e9777fcfdd61bd7585cfed71b2` | **void.** Superseded by rev 2. Kept as record only. |
| `BRIEF-003-rev2-ghost9-combined.md` | 10,888 | `4c8591d7bc9c018ba692d3c6b8e53d4861c56e600ac3c194eea1fc5642ff4f72df662f2da565c3a0bde1bc68f081b1ed3fa448be00bb714e2ab53a3303870319` | record of the brief the C1 probe reconstructs. Not needed to run C2a or C3. |
| `BRIEF-004-C0-repo-split.md` | 9,632 | `4dcf26e06bd5458ff948820fcb942f9a088fa66c09c1e72d5cf8a8db5cfad795b4302d93933c04146ef07c4991fa14446d3669ca8419ce741316c0e0ad987c23` | executed. Record only. |
| `BRIEF-004b-C0b-populate-ghost9-code.md` | 6,100 | `4b602f41586c039b002c9e127b87df7b6ce622a6569ce1ae682837619b50ace96198e6ab7f99482406364d71e938fbd9f076dca9b5f11b6cd01e3267c61d29ef` | executed. Record only. |

## 3. Path correction, and why it matters

Earlier versions of this manifest sent the corpus and harness to `tests/audit/`. That was wrong: `run_calibration.js` resolves `../src/coherence_calculus.js` from its own directory, so `tests/audit/` resolves to `tests/src/` and the harness throws on load. They live at **`audit/`**, which is what the file assumes and what Brief 006 says. C3's deliverable is therefore `audit/cc_v4_audit.js`.

## 4. What this file is not

It is not a brief. It carries no scope, no acceptance table, and no permission to change `src/`. Landing these files is a records task: no repair, no config change, no `src/` edit.
