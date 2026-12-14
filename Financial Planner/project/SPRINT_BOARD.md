# Sprint Board

## Current Sprint: W1-S3 — Transaction Processing

**Branch:** sprint/W1-S3
**Goal:** Transactions categorized, splits supported, historical data backfilled, weekly review surface functional.
**Sync point:** #4 — Categorization engine trained

### Backlog

| Story | Type | Description | Status |
| --- | --- | --- | --- |
| CNV-001 | Conversion | Historical backfill: BackfillService orchestration (parse via INT-002 → ENH-008 dedup → ENH-001 categorize → ImportLog), purchases-only + date-cutoff filters, halt-on-parse-error, supp-card attribution. Scenario test. | Backlog — blocked by Project Tracker `PT-W1` → `PT-W3` cutover (PT D-13, D-202); see `Project Tracker/PLAN.md` §1 |

### In Progress

| Story | Type | Description | Status |
| --- | --- | --- | --- |
| FRM-010 | Form | Reopened 2026-12-10 (D-338): Connection Manager sync status renders from the `SyncStatusType` code list and a criticality column — Criticality DataField third in the LineItem, hand-built ObjectStatus column, formatter, `SYNC_STATUS` and four i18n keys deleted (SPEC-01 BR-39 … BR-46, FUT-016 … FUT-018; BUILD_PLAN §6.3 Prompt 4). | Human review passed 2026-12-13 (Sandro) — awaiting commit. Final gate on the merged tree: tsc 0, lint 0 (`lint:banned-controls` 0, D-345), Jest 557/557, UI5 rows 100/100 |
| FRM-001 | Form | Reopened 2026-12-10 with ENH-009 (D-339): My Share % stored as a percent 0–100 (`Decimal(5,2)`) and rendered on the object page by annotation with a `%` unit — custom field, its handler, `PercentFractionType` and `refreshSplitShare` deleted; Split dialog stops converting; local database recreated (SPEC-02 BR-13, BR-30 … BR-36, FUT-008, FUT-016 … FUT-022; BUILD_PLAN §6.3 Prompt 5). | Human review passed 2026-12-13 (Sandro) — awaiting commit. Final gate on the merged tree: tsc 0, lint 0 (`lint:banned-controls` 0, D-345), Jest 557/557, UI5 rows 100/100 |
| FRM-003 | Form | Reopened 2026-12-10 (D-340 … D-345): CSV Import Wizard rebuilt on server-side staging rows (`ImportSession`, `ImportSessionFile`, `ImportStagingRow`) as an FPM page over `sap.fe.macros` — card table, resumable session, server-side clear/propagation, re-evaluation on edit, Save blocked by undecided duplicates; `parseCsvImport`, `reclassifyCsvRow`, `saveCsvImport` removed; `lint:banned-controls` chained (SPEC-01 BR-18 … BR-28, BR-36, BR-37, BR-47 … BR-65, FUT-008, FUT-009, FUT-011, FUT-015, FUT-019 … FUT-033; BUILD_PLAN §6.3 Prompt 6). Test rulings D-346 … D-348; open findings D-104 … D-120. | Human review passed 2026-12-13 (Sandro) — awaiting commit. Final gate on the merged tree: tsc 0, lint 0 (`lint:banned-controls` 0, D-345), Jest 557/557, UI5 rows 100/100 |

### Done

| Story | Type | Description | Status |
| --- | --- | --- | --- |
| ENH-001 | Enhancement | Categorization engine: three-pass matching pipeline (exact → starts-with → contains) returning vendor + dual taxonomy; user correction auto-creates MerchantPattern (learning). MerchantPattern entity + VendorCategoryStats CDS view. Wires FRM-003 pre-fill. | Done |
| ENH-009 | Enhancement | Split logic: TransactionSplit with mySharePct/myShareAmount (either/or, share ≤ total, reimbursed = 0). splitTransaction / bulkCategorize / correctCategorization actions on TransactionService; bulk learning dedupes per description. 4-file transaction module + Mapper, unit + SQLite integration tests. | Done — reopened 2026-12-10 with FRM-001 (D-339); see FRM-001 in W1-S3 In Progress |
| FRM-001 | Form | Transaction List: Fiori Elements List Report + Object Page — read-only list, object-page edit of vendor/PT/EC/notes (D-336), Split dialog, Apply Categories bulk, Re-categorize action, splits section, filters. Reopened 2026-11-04; functional + UX test rounds 1–13 and Human Review done 2026-11-05 (D-023 … D-100 closed except carried, none blocking Done: D-027 waits on FRM-009's Vendors page; D-025, D-026 await Sandro's design pick; D-042 is shared-library cleanup; D-055, D-065, D-076 defaults confirmed by Sandro 2026-11-05). | Done — reopened 2026-12-10 (D-339); see W1-S3 In Progress |

---

## Previous Sprint: W1-S2 — Ingestion Pipeline (merged a4535fc, tagged v1.2)

| Story | Type | Description | Status |
| --- | --- | --- | --- |
| INT-001 | Integration | SimpleFIN Bridge sync: 4-layer engine, ENH-008 dedup, node-cron scheduling, encrypted access URL, retry/backoff, connection_error/stale_data/unmapped_account alerts, null-card backfill | Done |
| INT-002 | Integration | CSV parsing engine: 4-layer engine + field parser + mapper, per-issuer format config resolution (Scotia/TD/CIBC/Amex), dedup classification, parseCsvImport action | Done |
| ENH-008 | Enhancement | Deduplication engine: evaluate() returns new/duplicate/potential_duplicate per SPEC-01 §4.3 | Done |
| FRM-003 | Form | CSV Import Wizard: 3-step freestyle wizard, tabbed review, saveCsvImport action, Import Log + Vendor entity + Transaction categorization FKs | Done — reopened 2026-12-10 in W1-S3 (D-340); see W1-S3 In Progress |
| FRM-010 | Form | Connection Manager: freestyle health page, manual Sync Now, Add Connection, Re-authenticate, account→card mapping | Done — reopened 2026-12-10 in W1-S3 (D-338); see W1-S3 In Progress |

---

## W1-S1 — Foundation & Seed Data (merged 513170a, tagged v1.1; checkpoint waived)

| Story | Type | Description | Status |
| --- | --- | --- | --- |
| CNV-002 | Conversion | Seed reference lookup tables from design specs | Done |
| CNV-003 | Conversion | Seed Sandro's card portfolio and historical data | Done |
| FRM-009 | Form | Master Data Maintenance: SM30-style CRUD for all config tables | Done |
