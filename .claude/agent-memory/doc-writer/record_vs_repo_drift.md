---
name: record-vs-repo-drift
description: A record's measured values can be stale against the repo; spot-check headline counts before rendering, and how the inline-cite check treats upstream D-nn
metadata:
  type: feedback
---

- **Spot-check the record's headline counts against the file they measure (read-only, one grep).**
  Rendering Project Tracker TH-001 from its approved doc (2026-11-04): the record said
  `theme-overrides.css` is 187 lines, 44 `:root` properties, Link `#8B6B1F`; the file on disk was
  390 lines, 89 properties, `--sapLinkColor: #7a5e1b` (commit 6abcd76, 2026-11-02, after the doc).
  **Why:** the writer must not re-measure or override the record, but silently rendering a stale
  value turns into a wrong `/ux-test` rubric. **How to apply:** render the record's value, and report
  the mismatch to the host as a gap/finding — never substitute your own measurement.
- **Names and citations drift too, not only counts.** FP TS-003 UI5 amendment (2026-11-04): the
  record named `lint:no-tracking-ids` (live script is `lint:tracking-ids`; file is
  `lintNoTrackingIds.ts`) and cited `gate-integration.md` §Recommendation (heading is §Verdict).
  **How to apply:** grep the module `package.json` for every `lint:*` name and grep the cited file's
  `^#` headings before rendering; `lint:doc-claims` would fail a wrong script name.
- **A record's claim about what a linter checks needs the linter read, not trusted.** The UI5 record
  said `lint:test-structure` "accepts only `test/{unit,integration}`"; that is its error *message*.
  The code keys on the `.test.ts` suffix, so `test/e2e/**/*.e2e.ts` fails for that reason instead.
  Read the scan root and the match rule (`collectFiles(TEST_DIR, …)`) before you write an
  enforcement row.
- **Contrast ratios are cheap to recompute** from two hexes (WCAG relative-luminance formula, a
  10-line Python script in the scratchpad). Doing it confirms the record's arithmetic; it does not
  confirm the hexes are current (see above).
- **"Every decision cited inline appears in the Decisions Reference" collides with upstream D-nn.**
  Stage docs cite earlier same-module decisions (D-146, D-30, D-143…) that belong to other stages'
  references. Treat the check as covering *this stage's* decisions only, and say so in the report.
- **A UI-rebuild record (hand-built → `macros:Table`/annotations) rules controls, not cell sources.**
  Project Tracker `UI5-MACROS` (2026-12-09): the record covered criticality but every cell the old
  page computed client-side had no server source — Defect Scope, Decision target, BR-24's "not
  recorded" (an i18n text, so no CDS literal), the chain Task count, the Stories list and its order
  (`Milestone.position` is unique per Initiative only). **How to apply:** grep the app's views for
  `formatter.` and `.length`, and check each surviving column/field against the projection before
  writing; returned as one batched gap. Links in cells (IA row navigation) are the same class.
  **Controls outside tables count too.** FP FRM-003 (2026-12-10): the record handled every table, but
  the wizard's Step 1 card `ComboBox` and Step 3 `ObjectNumber`s sit on the page, where
  `lintBannedControls.ts` bans them unless they are in a dialog or a `macros:Table` custom column.
  Grep the view for every `BANNED` entry in that linter, not only `Table`.
- **Check a record's state code list against its own lifecycle rules.** FP FRM-003: the session
  state list was `open/saved/discarded`, but Sandro's Discard ruling deletes the session, so
  `discarded` could never be stored. Every value must be reachable by some transition.
- **A host asking for `Status: Approved` on a new spec** is still Sandro's flip, not the writer's:
  write Draft and say so in the report.
- **Process decisions (skill/harness changes) logged by a stage have no natural inline home.** Cite
  them in Amendments → "outside this module" rows so the inline/reference check holds both ways.
- **Check a record's FUT expected result against the seed it runs on.** `UI5-DIALOGS` (2026-12-10): FUT-001 expected
  "toast names the sprint", but the journey seed's only sprint holds open work, so `planSprint` warns and the rule gives
  a Warning box. Wrote the seed-true result, moved the toast assertion to the Add Story FUT, reported it. **How to apply:**
  read `app/*/webapp/test/data/journey/*.csv` before rendering a Browser FUT's expected outcome.
- **"Restore to HEAD wording" can restore a sentence the same record rules false.** HEAD DS-001/SPEC-06 named
  `sap.fe.macros.Field` for dialog fields while the record closed that finding as "fields are `sap.m`". Restore, then
  strike the contradicted clause with the decision ID, and report it.
