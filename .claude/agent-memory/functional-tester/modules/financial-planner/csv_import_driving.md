---
name: fp-csv-import-driving
description: Driving FP FRM-003 (CSV Import wizard, staging rows) — OData FUTs via fetch, card seeding by SQL, viewport, stable ids, UTC createdat, failing-save trigger
metadata:
  type: reference
---

Measured 2026-12-11, FP FRM-003.

- Service path `/service/transactionSvcs`, no auth in dev. OData FUTs run through a node `fetch` helper seeded by `startCsvImport`; UI FUTs on `#/CsvImport`.
- Seed cards and vendors by SQL (`com_financialplanner_marketcard/offer/cardinstance`; `db/seed` is absent in worktrees). Give each card a unique `cardholdername`, or the card table shows identical "Scotia Gold Amex" rows.
- SQL-seeded `createdat` must be `now() at time zone 'utc'` (CAP stores UTC; plain `now()` made BR-37 newVendorNames look empty).
- Row-action buttons (Clear/Undo/Skip…) are not rendered below a ~1900px viewport: `page.setViewportSize({width:2560,height:1100})` before driving.
- Stable ids: tables `idNewRowsTable|idDuplicateRowsTable|idExcludedRowsTable`; tabs `idNewIconTabFilter|idPotentialDuplicatesIconTabFilter|idExcludedIconTabFilter`; `idParseReviewButton` (disabled until card + file), `idContinueButton`, `idSaveImportButton`. ComboBoxes and the description input carry generated ids — locate them by label or binding, then click, `keyboard.type`, click `[role=option]`. Row buttons by innerText.
- Step 1 has no back button: `page.reload()` returns to it.
- Failing-save probe: `create trigger … before insert on com_financialplanner_importlog … raise exception` on the scratch DB, drop it after.
