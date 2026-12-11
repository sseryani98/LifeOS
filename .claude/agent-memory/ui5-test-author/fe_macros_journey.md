---
name: fe-macros-journey
description: How a plain-OPA5 journey reads and drives sap.fe.macros tables, fields, forms and FE-generated bound-action dialogs at UI5 1.136.16 (ids, aggregations, traps)
metadata:
  type: reference
---

Measured 2026-12-09 on PT `app/project-view/` (macros-only FPM page, UI5 1.136.16 CDN). Page object:
`webapp/test/integration/pages/ProjectView.ts`.

- **Presentation variant API (macros Table, 1.136.16 source):** a custom column's `Content` entry is
  `{ Value: "CustomColumn::<key>" }`; `setPresentationVariant` shows the listed entries *at their index* and hides the
  rest, and a `GroupBy`/`SortOrder` missing from the new variant's properties is ungrouped/unsorted
  (`table/adapter/TablePVToState.js`). Edit the fetched variant, never a fresh one. Fake it with a real
  `sap/fe/navigation/PresentationVariant` (FP `csv-import-wizard/.../support/macroTableFakes.ts`).
- **Table:** `id: "<macroId>", viewName` finds the `sap.fe.macros.table.TableAPI`; `getAggregation("content")` is the
  `sap.ui.mdc.Table`; its `getAggregation("_content")` is the inner `sap.m.Table`. Read rows from `_content.getItems()`
  — `findAggregatedObjects` on the mdc table also returns the **unbound row template** (`__status3[|None|]`).
  `getRowBinding()` exists at runtime but not in `@sapui5/types` — cast. Columns: `mdc.getColumns().map(getHeader)`.
  No Create/Delete/search: `mdc.getActions()` filtered to `action.getVisible() && action.getAction()?.getVisible()` is
  `[]` (a hidden `BasicSearch` action is always there). Variant: `!mdc.getVariant()`. p13n: `getP13nMode()`.
- **The macro's `threshold="1000"` is silently dropped at 1.136** (TableAPI has no `threshold` property; types 1.150
  declare it): mdc threshold and growing threshold stay **10**. Past 10 rows a new row is not rendered — assert a
  re-read by `getRowBinding().getLength()` (server `$count`), not by a rendered cell.
- **Statuses:** a Criticality DataField/DataPoint renders an `sap.m.ObjectStatus` inside the FE field; read
  `text|state|icon?` — None (0) has state `None` and empty icon. `macros:Field` display control id ends `-display`
  (`…::Field-display`, `…::ObjectStatus-Field-display`); a `macros:Form`'s labels are `sap.m.Label`s.
- **FE action dialog (`editFlow.invokeAction`) ids are global, not view-prefixed:** dialog `fe::APD_::<Service.action>`,
  OK/Cancel `fe::APD_::<Service.action>::Action::Ok|Cancel`, field `APD_::<param>` (mdc Field), its input
  `APD_::<param>-inner` (EnterText works, Boolean takes "Yes"/"No", a fixed-value code takes its name), value-help icon
  `APD_::<param>-inner-vhi`. Use `searchOpenDialogs: true` with the id. Value-list rows: `sap.m.ColumnListItem` whose
  parent id includes `<Service.action>::<param>::FieldValueHelp`; `getBindingContext().getProperty("code"|"name")`.
- **`@mandatory` blocks OK client-side:** the mdc Field reads `getValueState() === "Error"` with text `Enter a value for
  "<Label>".`, the dialog stays open, nothing is sent. Cancel destroys/closes it; check closed via
  `Element.getElementById(id)?.isOpen()` in a `check`.
- **A `req.warn` from the action (sap-messages)** shows as an `sap.m.Dialog` with `getType() === "Message"` after OK —
  close it before asserting the page. The generated dialog is titled "Action Parameter", not the action's
  `@Common.Label`, when invoked from a Button through `invokeAction`.
- **"No reload" proof:** capture the view's binding context before the writes; after each write the same Context
  instance is still bound while the values changed.
- **Object-page FieldGroup field** (FP transactions FRM-001, 2026-12-10): FormElement id ends
  `FieldGroup::<Q>::FormElement::DataField::<prop>`; `getFields()[0]` is the `sap.fe.macros.Field`, its DOM text the
  display ("20.00 %" for `Decimal(5,2)` + `@Measures.Unit`). In Edit a plain Decimal is an FE `sap.m.Input` (`…::Field-edit`,
  value binding path = prop, `IsActiveEntity === false`); a currency amount is an mdc Field, read its
  `…::Field-edit-inner-inner` DOM `.value`. **A `SideEffects` whose sources share a field group fires only when focus
  leaves the group**: Tab from % into the amount (same group) re-read nothing; OPA `EnterText({pressEnterKey: true})`
  did fire it. Proven red by renaming the `$metadata` term `Common.SideEffects` → `Common.SideEffectsOff`.
- **Probe the page's FE runtime contract in the browser before trusting its unit fakes** (FP csv-import-wizard
  FRM-003, 2026-12-11; unit suite green, page dead): macros Table `selectionMode="Single"` renders **None** when no
  table action needs a selection (`ForceSingle` keeps it); its `selectionChange` parameter is **`selectedContext`**
  (array), not `selectedContexts`; in an FPM controller's `onInit` both `view.getModel()` and
  `getOwnerComponent().getModel()` are undefined (`getAppComponent().getModel()` works). Read
  `inner.getMode()`, `attachEvent("selectionChange", e => Object.keys(e.getParameters()))` and the service's
  `_model` on the live page first; each was a 60 s OPA timeout otherwise. TableAPI
  `setPresentationVariant` dropping any entry rejects "Not Found" in the FP shell (an unchanged round trip works).
- **A narrow OPA frame hides macros-table cells:** the Test Starter iframe was 1276 px; the New table put 6 of 10
  columns in `hiddenInPopin` (no DOM, so OPA never matches them, with or without `viewName`) and Show Details sat in
  the toolbar overflow. Start with `iStartMyAppInAFrame({ source, autoWait, timeout, width: 2400, height: 1200 })`
  (a `data/` constant — weight ≥5). An editor in a row: no `viewName`, `Ancestor(row)` + binding-path matcher.
- **Log `$batch` PATCH bodies and responses in the scratch runner** (`page.on("request")` / `"response"`): FP FRM-003's
  row edits went out as `PATCH ImportSessions(..)/newRows(..)` and the server refused them 409, while the CAP tier's
  `PATCH ImportStagingRows(..)` passes — the error dialog then blocked every later test as "table did not render".
- **After an inline row action, assert the row itself, not only the counts:** FRM-003's `clear` side effects
  (`in/session`, `in/session/newRows`) re-read the session's counts but left the cleared row editable until a reload
  (server had `isCleared` true) — a counts-only check would have passed.
- **Naming-convention verbs for page objects:** `keep`, `press`, `pick` fail; `save`, `select`, `open`, `confirm`,
  `cancel`, `write`, `check`, `close` pass. `iStartMyUIComponent({componentConfig, hash, timeout})` is weight ≥5 for
  `lint:test-data` — build it in `support/` (`journeyStart.ts`).
