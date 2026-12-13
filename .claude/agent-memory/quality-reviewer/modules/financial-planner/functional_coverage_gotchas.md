---
name: functional-coverage-gotchas
description: Reusable checks for the functional-coverage reviewer role (spec->test mapping) in Financial Planner; where real gaps hid in the ingestion run 2026-11-02
metadata:
  type: feedback
---

Checks that found real defects when mapping SPEC-nn rules to tests:

- **FRM-* wizard rules live in app/ controllers, not srv/.** The ingestion backend was at 99% coverage, but SPEC-01 FRM-003 logic (clear/propagate/undo, moving a fixed Excluded row into New) sits in `app/csv-import-wizard/webapp/controller/*.controller.ts` and no frontend test exists. Two confirmed spec breaches were there: undo does not revert propagated rows, and a fixed Excluded row comes back with amount 0. Always read the controller for each FRM rule.
- **Mocks whose fixture values equal production defaults make "fallback" tests vacuous.** `simplefinMocks.ts` CONFIG = SYNC_DEFAULTS (7/3/3), and `getNumericConfig` is re-implemented in the mock, so a test named "falls back to defaults" proves nothing. Compare mock config values with `constants.ts` defaults.
- Key-insensitive reference mocks: see [[test-review-gotchas]]. The same mock means no rule-to-alert-type mapping is tested anywhere.
- **Uncovered DataService lines = a filter rule no test exercises.** `simpleFinDataService.ts:60-71` (isActive / lastSyncAt filters) is spec rule BR-32. Read the uncovered-lines column as a list of rules, not as a style issue. Same for **uncovered branch lines in a mapper**: `csvSessionMapper.ts:164,166` (2026-12-11) were the vendor/EC halves of BR-57's "a user-set value is never overwritten" — every test flagged only the purchase type. And a constant trigger list (`STAGING.REEVALUATE`) is only as tested as the keys the specs actually PATCH.
- **Not a defect: `req.params[0]` is `{ID}` on cds 9.** `cds.env.features.consistent_params` defaults to true (`node_modules/@sap/cds/lib/env/defaults.js:49`), so `params?.[0].ID` works. Do not flag it until cds^10.

**Why:** these were the only gaps under a suite that looked green with 99% coverage.
**How to apply:** run these checks first on any module's functional-coverage review. SPEC-14 (CNV-001) is a one-off script, not the ingestion module, so skip it on ingestion runs.

Added 2026-11-04 (transaction / recurring-split run):

- **Pre-filled dialogs: tests cover the untouched confirm, not the edited one.** `SplitTerms.resolveShares` decides "user overrode the suggestion" vs "untouched" by comparing to the stored suggestion; the QUnit suite only confirmed untouched suggestions. Look for the edited-field branch on any suggestion/seed flow.
- **"Field stays editable" proven by `$metadata` absence of `Core.Computed` is vacuous** against an entity-level `@readonly`/UpdateRestrictions (FRM-010 `adminService.test.ts` "leaves the Active toggle client-editable", 2026-12-10). Ask for a PATCH + readback instead. Closed in re-review 2 by pairing it with a compiled-CSDL `UpdateRestrictions`/`InsertRestrictions` check (`readAdminEntitySetCapabilities`) — together they catch element and entity locks, so do not re-raise.
- **An OData action with only its 400 path tested hides a mis-read `req.data` key**: every call 400s and the test still passes (claimSetupToken, 2026-12-10). Look for the happy path at the HTTP surface.
- **`db/data/` holds no Transaction or TransactionSplit CSVs** (checked 2026-11-04), and journeys seed only from `db/data`. A FRM-001 split/suggestion journey therefore needs a `db/` seed change first: `needsSourceChange: true`.
- **"Whichever layer refuses" tests can starve the declarative layer.** FUT-017 step 4 accepts a handler or `@assert.range` refusal, but its $200 fixture makes the draft-edit handler answer first, so the entity range on `TransactionSplit.mySharePct` never fires in any test. On a $1.00 charge, 100.01% and -0.01% round to $1.00 and -$0 and pass the handler. Pick a fixture where only the annotation can answer.
