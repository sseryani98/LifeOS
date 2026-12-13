---
name: cap-annotation-probes
description: Runtime probe results at @sap/cds 9.8.4 that settle cap-annotation-hunter verdicts, plus the scratch-probe harness recipe that works in this repo
metadata:
  type: reference
---

Probed 2026-12-08 against the pinned `@sap/cds` 9.8.4 (compiler 6.9.3), with an un-annotated control.

- **Bound action on a missing key is NOT 404'd by CAP.** `srv.send({event, entity, params:[{ID:missing}]})`
  reaches the `on` handler and returns normally. So a `checkWorkspaceTarget`/`checkInitiativeTarget`
  existence guard before a bound action is **Justified**, never Redundant.
- **`@flow.status` + `@from`/`@to` exists and fires** (409 `INVALID_FLOW_TRANSITION_SINGLE`), but
  `cds.compile.for.flows` throws unless the status association's target `code` is an **enum**.
  Project Tracker's `InitiativeStatus : CodeList {}` has no enum, so adopting `@flow` is a model change,
  and its fixed error key cannot carry args (e.g. `addStory`'s list of Active sprints) — keep such
  guards Justified unless the spec drops the named message.
- **A projection's `order by` is NOT applied to an `$expand` into it.** `entity Kids as projection on
  p.Kid order by at desc, ID` sorts a direct read of `Kids`, but `View { kids }` expanded via
  `.columns(v=>{v.kids(k=>{...})})` came back in key order. So an after-READ sort of an expanded
  association (Project Tracker `registerOrder.ts`) is **Justified**, never Missed-for-`order by` —
  despite the skill reference's §Implicit sorting pointing there. Severity rank orders (Critical>High>
  Medium>Low) are not column orders either.
- **A virtual filled by an after-READ re-SELECT is often a calculated column.** `case when milestone.storyId
  is not null then workspace.slug || '/' || milestone.storyId else coalesce(initiative.name, workspace.slug)
  end` in `extend projection` runs and sorts at 9.8.4 (probed 2026-12-09). Not catalogued in the skill
  reference, so probe it; zero-padding via `substr(x,-3)` is SQLite-only (Postgres reads negative start
  differently) — padding stays Justified. **Project Tracker Defect `scope` / Decision `targetText` were
  ruled to stay handler virtuals (D-292, SPEC-13 BR-24) — Justified, do not re-report.** Grep
  `DECISIONS_LOG.md` for the entity before shipping any calculated-column row.
- **Element `@readonly` via `annotate Proj with { f @readonly }` strips `f` on UPDATE and INSERT through
  the service, leaves sibling fields writable** (probed 2026-12-10, control projection wrote through).
  Check for it on a writable projection whose server-owned columns (sync status, `*Enc`) no handler guards
  — Financial Planner `AdminService.ProviderConnections` (its `isActive` Switch PATCHes the entity).
- **`excluding { notNullCol }` on a writable projection leaves POST open → raw 500** (`SQLITE_CONSTRAINT_NOTNULL`
  naming the column). `@Capabilities.InsertRestrictions.Insertable: false` → 405 `ENTITY_IS_NOT_CRUD` at
  9.8.4 (probed 2026-12-10, un-annotated control 500'd). FP `ProviderConnections` minus `accessUrlEnc`.
  POST with every field: a `@mandatory` column with a `default` still fires `ASSERT_MANDATORY` when omitted.
- **Action-param `@mandatory` parity:** `cds compile srv --to edmx-v4 --service X > file` and grep
  `Common.FieldControlType/Mandatory` per param — a param whose entity column is `@mandatory` but the
  param is not gets no required marker in FE's dialog (Project Tracker `planSprint` name/branch).
- **`@assert.range: [0, _]` on a Decimal action param fires** (2026-12-10): `-5` → `ASSERT_RANGE`,
  target = param name; `null`/omitted passes, so it composes with an either/or handler. Fastest
  action-param probe: `const S = await cds.serve('S').from(csn)` (no app arg), then `S.send(ev, data)`.
- **`@mandatory` on a scalar `UUID` action param rejects omitted, `null`, `''` and `'   '`** with `ASSERT_MANDATORY`
  before any `on` handler (2026-12-11, un-annotated twin ran all four). So a Validator's `!x?.trim()` on such a
  param is unreachable from OData — Redundant, and its own message key is dead (FP `startCsvImport` `csv.cardRequired`).
- **A type's `@assert.range` reaches every use** (2026-12-10): `type Amt : Decimal @assert.range:[0,_]` fires
  `ASSERT_RANGE` on an action param `x: Amt` and on an entity element `amt: Amt` (plain-Decimal control passed).
- **`@assert.target` fires on draft PATCH and on activation** (2026-12-10): a dangling `v_ID` written into the
  draft table → `draftActivate` 400 `ASSERT_TARGET` target `v_ID`; un-annotated twin activated. So a before-SAVE
  "does this vendor/category exist" check on a draft entity is **Missed**, not Justified (FP `applyInlineEditLearning`).
  A custom `before('UPDATE', X.drafts)` runs *before* the range/target assert — the handler still sees bad input.
  Activation via `S.send({event:'draftActivate', query: SELECT.one.from(E.drafts).where({ID})})`; `entity+params` 501s.
- **Harness recipe:** scratch dir, `NODE_PATH="c:/Projects/Life OS/node_modules" node t.js`; give the
  probe CDS a `namespace` (a service projection named like its entity is a circular ref otherwise); set
  `cds.env.requires.db = {kind:'sqlite', credentials:{url:':memory:'}}` before `cds.connect.to('db')`;
  `cds.deploy(rawCsn)` with no `.to()` (a `.to('sqlite::memory:')` is a second DB), not the
  `for.nodejs` model (that one re-generates FKs and fails). No `express` at the root — query
  service views through `cds.db.run(SELECT.from('Svc.View'))` instead of `cds.serve`. HTTP variant
  (works in the `lifeos-fp` worktree, no cds-dk there): scratch `package.json` with an sqlite `:memory:`
  db, then `NODE_PATH=<tree>/node_modules <tree>/node_modules/.bin/cds-serve all --port N` + curl (`bin/serve.js`
  needs `cds-serve` args; `bin/cds-serve.js` does not exist). Kill only your own PID (`netstat -ano`).
- **Dead cross-field `@assert: (case …)`:** grep `db/**/*.cds` for `@assert *:` (bare, not `.unique`/
  `.range`) — it fires nothing at 9.8.4, so then grep its message key in `srv/**/*.ts`. Financial
  Planner `db/reference/schema.cds` (IssuerApplicationRule, CsvFormatConfig) had no handler (2026-12-10).

Related: [[reference-review-gotchas]]
