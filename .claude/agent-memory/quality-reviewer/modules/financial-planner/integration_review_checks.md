---
name: integration-review-checks
description: Fast checks for Financial Planner integration/mocking reviews — facade registration under cds.test, req.params shape, _enc exposure
metadata:
  type: reference
---

Checks that found real gaps in the ingestion integration review (2026-11-02):

- **cds.test does not load the TS service impl.** A module's integration tests only exercise OData
  actions if its `support/` registers the facade on the served service. The pattern to compare
  against is `registerTransactionHandlers` in `Financial Planner/test/integration/transaction/support/transaction.ts`.
  No `register*Handlers` in a module's support = its actions/after-handlers are untested over OData,
  even if test titles say "Sync Now".
- **`req.params` shape is not stable.** `transactionService._resolveTransactionKey` documents CAP
  delivering the key as a string OR `{ ID }`. Any service doing `req.params?.[0] as { ID }` whose
  unit test hand-builds `params: [{ ID }]` is a self-fulfilling mock — flag it.
- **`_enc` exclusion:** grep `srv/*.cds` for `excluding` / `@cds.api.ignore`. FRM-010 (2026-12-10) added
  `excluding { accessUrlEnc }` + `Insertable: false` + element `@readonly` sync columns on
  `AdminService.ProviderConnections`, pinned by `adminService.test.ts` "connection field guard". DataServices
  read db-level entity names (`ENTITIES.*` / ingestion `constants.ts`), so the sync engine is unaffected —
  don't re-flag. Card `_enc` fields: re-check per projection — `grep "as projection on CardInstance" srv/`;
  `TransactionService.CardInstances` (`srv/transaction/entities.cds`) had no `excluding` and no test on 2026-12-11,
  and FRM-003 made it the CSV wizard's card table source. A plain projection is the leak shape.
- Order dependency: grep integration specs for comments like "created by the prior test" and for
  `to.have.length(N)` totals that only hold after earlier `it`s ran.

Related: [[feedback_no_framework_tests]]

- **Null/empty function results tested in-process only.** A support helper that calls `buildTransactionService().method(actionRequest(...))` bypasses wrapHandler, the CDS return type and OData serialization. If only the happy path goes over `GET`, the wire shape of a `null` return (204 vs `value: null`) is unpinned while the UI5 fake hard-codes `getObject() === null`. (2026-11-04, `suggestRecurringSplit`.)

- **Enum column + unmanaged `Association to XType on x.code = field` is the FP house pattern, not a twin value set.** `db/transactions/schema.cds` (`source`/`sourceType`, `categorizationStatus`/`categorizationStatusType`) and FRM-010's `lastSyncStatus`/`lastSyncStatusType` all keep the `String enum` beside a CodeList CSV. Do not file the enum + CSV pair as duplication. (2026-12-10.)

- **A closed door needs its open door tested.** When a change adds `Insertable: false` (405 test) and names an action as the only creation path, check that action has an OData happy-path test, not just a 400 and a direct-Service call. FRM-010: `claimSetupToken` had only the 400 over OData; `claimConnection` was tested in-process. (2026-12-10.)

- **Shell `NAV_CONFIG.recordHash` on a list with no Detail route is not dead config.** `app/shell/test/unit/NavConfig.qunit.ts` round-trips `recordHash` for every FE-list entry and requires it to differ from `hash`, so read-only lookups (AlertTypes etc., no ObjectPage) must still carry one. Do not file it as dead-code without also proposing the test change. (2026-12-10.)
- **Annotation refusals proven only on a synthetic path.** When a rule moves from a Validator to a CDS type annotation (`@assert.range` on `ShareAmount`, FRM-001 D-339, 2026-12-11), check the spec drives the *user* paths (the action, the draft PATCH/activate), not just `srv.run(UPDATE … deep)` or a raw `INSERT` helper. An assertion on `error.i18n === "{i18n>key}"` proves the placeholder, not that the key resolves; compare with a sibling spec that asserts the resolved message text.
