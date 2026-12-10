---
name: cap-migration-checks
description: A record that retypes a stored column on Postgres must be checked against CAP schema evolution and dependent views before rendering its migration step
metadata:
  type: feedback
---

- **A record's "run this ALTER before `cds deploy`" can be unexecutable twice over.** FP SPEC-02
  am. (2026-12-10, My Share % `Decimal(5,4)` → `Decimal(5,2)` ×100): (1) `@sap/cds`
  `lib/dbs/cds-deploy.js:68` turns schema evolution **on by default for postgres**, diffing against
  the `cds_model` table, and the compiler refuses: "Changed element “mySharePct” is a lossy scale
  change and is not supported" — a manual ALTER does not update `cds_model`, so deploy still fails.
  (2) Postgres refuses `ALTER COLUMN … TYPE` on a column a view selects
  (`TransactionService_TransactionSplits`). Widening (`Decimal(7,4)`) passes: the delta emits
  `DROP VIEW` / `ALTER` / `CREATE VIEW` itself. Returned as a gap.
- **How to check (read-only, ~1 min):** `npx cds compile srv --to sql --dialect postgres` for the
  real table/view names (CAP emits them unquoted, so Postgres folds case and an unquoted statement
  matches), then a scratchpad script: `cds.compile.to.sql.delta(csn, {dialect:'postgres'},
  JSON.stringify(delta(csn).afterImage))` with the element's `precision`/`scale` mutated. Require
  `@sap/cds` by absolute path (`C:/Projects/Life OS/node_modules/@sap/cds`); the scratchpad has no
  `node_modules`.
- **Draft tables follow `<Service>_<Entity>s_drafts`** (`TransactionService_TransactionSplits_drafts`).
- **A record's "draft PATCH is rejected by the entity `@assert.range`" is usually false.** CAP
  `libx/_runtime/fiori/lean-draft.js` (~1108-1130, 9.8.4) downgrades validation errors on a draft
  PATCH to `DraftMessages` so the PATCH succeeds; only activation fails. A module handler on
  `X.drafts` PATCH may refuse first (FP `applySplitShareEdit` → `amountExceedsTotal`, pinned by an
  existing test). Grep the integration suite for the PATCH refusal before rendering its key.
