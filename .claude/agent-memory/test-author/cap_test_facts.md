---
name: cap-test-facts
description: Verified CAP 9.8.4 / cds.test facts - facade registration (planner), req.params shape, error status, path-expression columns, virtual elements stripped on INSERT, service-level reject shape
metadata:
  type: reference
---

- `cds.test("serve", ...)` does NOT load the TS service impls (`srv/*-service.ts`), so no facade is registered. To hit an action/hook over OData, `cds.connect.to("<Service>")` in a `beforeAll` support helper and `new XFacade(srv, engine).registerHandlers()` (pattern: `registerTransactionHandlers`, `registerSimpleFinHandlers`, `registerCsvImportHandlers`).
- At @sap/cds 9.8.4, `req.params[0]` is a `{ ID }` object for a bound action (`POST Entity(<uuid>)/Service.action`) AND for `after("UPDATE")` on a `PATCH Entity(<uuid>)` — verified 2026-11-02 by simpleFinSync facade specs passing.
- A handler calling `req.error({status: 400})` and returning undefined yields an HTTP 400; cds.test's axios rejects, so assert via `.catch((error: { status: number }) => error)` then `response.status`.
- String path expressions work in support readers: `.columns("alertType.name as alertTypeName")`.
- A String action returns `{ data: { value: "<text>" } }`.
- **A projection's `virtual` element is stripped before any handler sees it** on a service-level `srv.run(INSERT.into("Svc.Entity"))` at 9.8.4 — gone from `req.data` and `req.query.INSERT.entries` in `before` and `after` CREATE, for both `virtual null as x : T` and `virtual x : T`. Adding `@Core.Computed: false` on the element keeps it in `req.data`. Measured 2026-11-03 on Project Tracker's `createdDone` (D-244). An unknown key on that path throws `Property "x" does not exist in Svc.Entity`.
- Service-level `req.reject(409, key)` reaches a direct `srv.run` caller as `{ code: 409, message: key }`, not localized; over OData the same rejection is localized from messages.properties, and `{0}` stays literal unless the handler passes args.
- A `managed` `modifiedAt` supplied on a db-level `INSERT.into("ns.Entity")` is kept (probe 2026-11-04, cds 9.8.4 SQLite), so "most recent by modifiedAt" fixtures can pin timestamps.
- Each spec file gets its own in-memory DB; rows persist across `it`s in a file, so any spec that writes must own unique ids/cards/file names (TEST_STRATEGY §6.3). Prove it with `npx jest <file> -t "<title>"` per spec.
- A function `returns <ComplexType>` whose handler returns `null` answers **HTTP 204 with an empty body** (axios `data === ""`) over OData at 9.8.4 — measured 2026-11-04 on the planner's `suggestRecurringSplit`. A "no result" test that calls the Service in-process skips that wire contract; assert status + `""` via GET.
- `req.warn` on a successful OData action arrives in the **`sap-messages` response header** (JSON array of `{code, message, numericSeverity}`), not the body; `code` becomes the i18n key when the message key resolves in messages.properties (`libx/odata/middleware/error.js` `_normalize`, cds 9.8.4). Reader: PT `test/integration/tracker/support/headerActions.ts`.
- **CAP enforces `@Capabilities.InsertRestrictions.Insertable: false` / `DeleteRestrictions.Deletable: false` in-process too** (`libx/_runtime/common/generic/auth/capabilities.js` → 405 `ENTITY_IS_NOT_CRUD`), not just in `$metadata`. Putting them on PT `Defects`/`Activities` broke the migration's `loadHierarchy` and every verb write (2026-12-09 prototype). To hide FE's Create/Delete on a verb-written entity, `@UI.CreateHidden`/`@UI.DeleteHidden` is the safe form; a test of "hidden by annotation" should accept either.
- A projection column `case actor.kind.code when 'human' then 5 else 0 end as x : Integer` (path through two associations) reads fine over a navigation read and leaves the projection insertable through the service (verbs still wrote Activity rows). Measured 2026-12-09.
- A bound-action handler can stamp `managed` `createdBy` as a fixed identity by setting `cds.context.user` **before its first statement**; set after a SELECT, the tx keeps the request user (`createdBy` came back `anonymous`). Measured 2026-11-06, PT SPEC-05 prototype, so asserting `createdBy: sandro` on a form-written row is satisfiable in the action tx.
