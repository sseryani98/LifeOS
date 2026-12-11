---
name: cap-rejection-shapes
description: Observed error shapes on @sap/cds 9.8.4 + SQLite for @mandatory, @assert.unique and String(n) overflow, so contract tests can pin them without a probe run
metadata:
  type: reference
---

Observed in Project Tracker `test/integration/tracker/tests/readPath.test.ts` (2026-11-02, cds 9.8.4, SQLite in-memory):

- **@mandatory field omitted on POST** -> HTTP 400, `error.code` `ASSERT_MANDATORY`, `error.target` = the bare field name (`branch`, `executedAt`, `decidedAt`). A single missing field gives a single error, not MULTIPLE_ERRORS.
- **Entity-level @assert.unique violated** -> HTTP 500, `error.code` `SQLITE_CONSTRAINT_UNIQUE`, `error.message` contains `Entity.field` (e.g. `Initiative.position`, `Milestone.position`, `Workspace.slug`). Never an ASSERT_UNIQUE code (TEST_STRATEGY §9.1).
- **@mandatory trims**: a blank `"   "` is refused `ASSERT_MANDATORY` like a missing value (`@sap/cds/lib/req/validate.js:117`, `v.trim?.() !== ""`), on entity fields and action parameters alike. Moving a hand-written "text required" key to `@mandatory` therefore retires the key outright, blank case included.
- The OData harness `RejectedWrite` (`support/odataHarness.ts`) now carries `target`; use it to prove *which* field was refused.

**How to apply:** pin these directly; re-verify only if the cds pin moves.

- **`String(n)` overflow on a service-level `srv.tx(...).run(INSERT.into("TrackerService.X"))`** -> rejected `ASSERT_DATA_TYPE`, `target` = the field, `args[0]` = the value (seen 2026-11-04, a 494-char `Defect.title` into `String(200)`). So a "fits the column" assertion on rows written through the service is a framework test — drop it; it can never fail on a passing load.
- **`@assert.range` + `@assert.range.message: '{i18n>key}'` on an action param** (FP `splitTransaction.mySharePct`, probed 2026-12-10) -> HTTP 400, `error.code` stays **`ASSERT_RANGE`**; the key only supplies `error.message` (its text). A brief saying "400 `<key>`" means assert the message text (or `ASSERT_RANGE`), never `code === key`. A value that also breaks the Decimal precision (150 into `Decimal(5,4)`) adds `ASSERT_DATA_TYPE` and the top level becomes `MULTIPLE_ERRORS` — so a type change flips which payloads give a single error. Draft PATCH rejects `ASSERT_DATA_TYPE` on the spot, but an entity-element `@assert.range` does **not** fire on draft PATCH: a before-PATCH handler answers first (prototyped ENH-009 2026-12-10: `mySharePct` 100.01 on a `[0, 100]` element gave the handler's `amountExceedsTotal`). So a "negative value kept out of the active row" test is layer-agnostic and passes on day one if a handler already refuses it.
- **Accumulated `req.error()`s thrown by in-process `req.reject()`** (a `new cds.Request` inside `srv.tx`, not HTTP) -> the error has `message: "MULTIPLE_ERRORS"`, **no `code`**, and `details[]` each with `code`/`status`/`target`. A harness that unwraps on `error.code === "MULTIPLE_ERRORS"` never unwraps, and `keys` comes back `["MULTIPLE_ERRORS"]` (Project Tracker `integration/migration/support/migrationHarness.ts`, fixed 2026-11-04 to key on `Array.isArray(details)`). Single errors are thrown bare.
