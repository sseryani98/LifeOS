# SPEC-01: Ingestion Pipeline

**Spec ID:** SPEC-01
**Name:** Ingestion Pipeline
**FRICEW Objects:** INT-001, INT-002, ENH-008, FRM-003, FRM-010
**Wave:** 1
**Sprint:** W1-S2; FRM-003, FRM-010 reopened in W1-S3 (D-338, D-340)
**CDS Services:** TransactionService (INT-002, ENH-008), AdminService (INT-001, FRM-010)
**Status:** Approved

---

## 1. Change History

| Date       | Author          | Description                                                                                                                                   |
| ---------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-02-16 | Sandro & Claude | Initial creation — workshop complete. D-87 through D-91 logged.                                                                               |
| 2026-02-16 | Sandro & Claude | Cross-spec amendments from SPEC-14: FRM-003 multi-file upload (D-108), Import Log `skipped_count`, System Config `SIMPLEFIN_CONNECTION_DATE`. |
| 2026-12-10 | Sandro & Claude | D-338: FRM-010 reopened — sync status renders from the `SyncStatusType` code list and a criticality column, not a hand-built ObjectStatus (§3, §4.5, BR-39 … BR-46, FUT-016 … FUT-018). D-45 stands. |
| 2026-12-10 | Sandro & Claude | D-340 … D-345: FRM-003 reopened — the wizard is rebuilt on server-side staging rows (`ImportSession`, `ImportSessionFile`, `ImportStagingRow`) as an FPM page over `sap.fe.macros`; `parseCsvImport`, `reclassifyCsvRow`, `saveCsvImport` removed; `lint:banned-controls` chained (§3, §4.4, §6, §9, BR-18 … BR-28, BR-36, BR-37, BR-47 … BR-65, FUT-008, FUT-009, FUT-011, FUT-015, FUT-019 … FUT-033). |
| 2026-12-11 | Sandro & Claude | D-346: row-action and `#Reevaluate` side effects target the `ImportSessions` entity set, not `in/session/...` paths, which cannot reach the page at UI5 1.136 (BR-57, BR-61). |
| 2026-12-11 | Sandro & Claude | D-347: FRM-003 test findings — an empty or unparseable file is refused (BR-52); a row's card must be an attribution card (BR-56); Card dropdown labels carry the cardholder (BR-63); Potential Duplicates action columns widened so their labels fit (§4.4). |
| 2026-12-11 | Sandro & Claude | D-348: New and Potential Duplicates columns carry `@UI.Importance`, so low columns pop in on a laptop while row actions stay in the row (§4.4). |
| 2026-12-11 | Claude          | refresh-docs after the FRM-003 build: §4.4 row-action side effects name the entity set (D-346, as BR-61); PATCH errors add `csv.rowCardNotAttributable` (BR-56); §6 empty-file key is `csv.fileRequired` (BR-52); BR-49 names `annotations.cds` for the restrictions. |
| 2026-12-13 | Claude          | refresh-docs: header sprint names the W1-S3 reopen; §4.4 adds the PATCH `ImportSessions` row BR-49/BR-53 already describe; §6 adds rows for the six Validator keys §4.4 and BR-52/BR-56 already name. |
| 2026-12-13 | Sandro & Claude | Review rulings: §4.4 PATCH `ImportSessions` marks `rows` and `files` read-only (a deep PATCH could drop staged rows, BR-49); §6 adds `ingestion.csv.wizardStepOutOfRange`; a staging row's file link is required (DATA_MODEL). No BR or FUT count change. |

---

## 2. Overview

The ingestion pipeline is how transactions enter the system. SimpleFIN Bridge pulls daily from TD, Amex, and CIBC (INT-001). CSV import handles Scotiabank ongoing and provides backfill infrastructure shared with CNV-001 (INT-002). A shared deduplication engine (ENH-008) prevents double-counting across sources and repeat imports. FRM-003 is the wizard UI for CSV imports with batch categorization. FRM-010 manages SimpleFIN connections and account-to-card mapping.

Key decisions: D-30 (SimpleFIN as V1 aggregator), D-31 (Scotia CSV), D-33 (Amex supp workaround), D-34 (broken connection detection), D-42 (ignore pending), D-87 (System Config), D-88 (two-tier dedup), D-89 (batch import UX), D-90 (CSV Format Config expansion), D-91 (Amex supp card CSV attribution), D-338 (FRM-010 sync status by annotation), D-340 … D-345 (FRM-003 on staging rows).

---

## 3. Data Model References

| Entity              | Role                                             | DM-001 Ref | Amendment?                                                                                                                                     |
| ------------------- | ------------------------------------------------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Transaction         | Target for all ingested transactions             | §5.1       | —                                                                                                                                              |
| Provider Connection | SimpleFIN credentials + health status            | §4.12      | Add unmanaged association `lastSyncStatusType` → Sync Status Type on `code = lastSyncStatus`; no column added or retyped (D-338)               |
| **Sync Status Type** | **NEW** — label code list for `last_sync_status` | §4.12      | New `sap.common.CodeList`, `key code : String(20)`, display only; the enum stays (D-45, D-338)                                                  |
| Provider Account    | Maps SimpleFIN accounts → card instances         | §4.13      | —                                                                                                                                              |
| Card Instance       | Transaction attribution target                   | §4.4       | Add `cardholder_name` (text, optional)                                                                                                         |
| CSV Format Config   | Issuer-specific parsing rules                    | §3.6       | Add `status_column`, `status_posted_value`, `debit_column`, `credit_column`, `cardmember_column`. Make `amount_column`/`amount_sign` optional. |
| Vendor              | Created on-the-fly during CSV review             | §4.8       | —                                                                                                                                              |
| Alert               | Connection errors, stale data, unmapped accounts | §6.1       | —                                                                                                                                              |
| **System Config**   | **NEW** — TVARVC-style runtime parameters        | —          | New entity (D-87)                                                                                                                              |
| **Import Log**      | **NEW** — CSV import history                     | —          | New entity (D-89). Still one row per save, written by `save` (D-340)                                                                          |
| **Import Session** | **NEW** — one CSV import, open or saved, per card | §5.12 | New entity; `files` and `rows` are compositions (D-340, D-342) |
| **Import Session File** | **NEW** — an uploaded file and its content | §5.13 | New entity (D-340) |
| **Import Staging Row** | **NEW** — one parsed row under review | §5.14 | New entity (D-340, D-343) |
| **Import Session State Type**, **Import Bucket Type**, **Duplicate Decision Type** | **NEW** — label code lists for the three new enums | §5.12, §5.14 | `sap.common.CodeList`, `key code : String(20)`, display only; the enums stay (D-340) |

### System Config (NEW — D-87)

| Attribute   | Type | Required | Notes                      |
| ----------- | ---- | -------- | -------------------------- |
| id          | PK   | yes      |                            |
| key         | text | yes      | Unique parameter name      |
| value       | text | yes      | Parsed at runtime          |
| description | text | yes      | Human-readable explanation |

Initial parameters:

| Key                      | Default | Description                          |
| ------------------------ | ------- | ------------------------------------ |
| SIMPLEFIN_SYNC_TIME      | 20:00   | Daily sync time (HH:MM, 24h)         |
| SIMPLEFIN_LOOKBACK_DAYS  | 7       | Days to look back on each sync       |
| SIMPLEFIN_RETRY_ATTEMPTS | 3       | HTTP retry count on failure          |
| SIMPLEFIN_STALE_DAYS     | 3       | Days without sync before stale alert |

### Import Log (NEW — D-89)

| Attribute         | Type               | Required | Notes                   |
| ----------------- | ------------------ | -------- | ----------------------- |
| id                | PK                 | yes      |                         |
| card_instance_id  | FK → Card Instance | yes      |                         |
| file_name         | text               | yes      | Original file name      |
| import_date       | timestamp          | yes      |                         |
| transaction_count | integer            | yes      |                         |
| total_amount      | decimal            | yes      | Sum of imported amounts |

### CSV Format Config Amendments

| New Attribute       | Type | Required | Notes                                     |
| ------------------- | ---- | -------- | ----------------------------------------- |
| status_column       | text | no       | Column for posted/pending status          |
| status_posted_value | text | no       | Value meaning "posted" (e.g., "posted")   |
| debit_column        | text | no       | For split debit/credit formats (TD, CIBC) |
| credit_column       | text | no       | For split debit/credit formats (TD, CIBC) |
| cardmember_column   | text | no       | For supp card attribution (Amex)          |

When `debit_column`/`credit_column` are set, `amount_column`/`amount_sign` are null (and vice versa).

### Card Instance Amendment

| New Attribute   | Type | Required | Notes                                                  |
| --------------- | ---- | -------- | ------------------------------------------------------ |
| cardholder_name | text | no       | For CSV supp card attribution (e.g., "SANDRO SERYANI") |

---

## 4. Functional Description

### 4.1 INT-001 — SimpleFIN Transaction Sync [Interface]

**API Contract:**

| Element    | Detail                                                                             |
| ---------- | ---------------------------------------------------------------------------------- |
| Protocol   | HTTPS, HTTP Basic Auth                                                             |
| Base URL   | Decrypted from `Provider Connection.access_url_enc`                                |
| Endpoint   | `GET /accounts?start-date={epoch}&end-date={epoch}`                                |
| Rate limit | 24 requests/day per access token                                                   |
| Response   | `{ errors: [], accounts: [{ id, name, currency, balance, transactions: [...] }] }` |

**Data Mapping:**

| SimpleFIN Field   | Transaction Attribute   | Transform                                |
| ----------------- | ----------------------- | ---------------------------------------- |
| `id`              | `external_id`           | Direct — stable ID for dedup             |
| `posted`          | `posted_at`             | UNIX epoch → date                        |
| `amount`          | `amount`                | String → decimal. Negative = charge.     |
| `description`     | `raw_description`       | Direct, never modified                   |
| `transacted_at`   | `transacted_at`         | UNIX epoch → date (if present)           |
| `pending`         | —                       | Discarded. `?pending=1` not used (D-42). |
| (account mapping) | `card_instance_id`      | Provider Account → Card Instance FK      |
| (account mapping) | `provider_account_id`   | Resolving Provider Account               |
| —                 | `source`                | `simplefin`                              |
| —                 | `categorization_status` | `uncategorized`                          |
| —                 | `is_excluded`           | `false`                                  |

**Scheduling:** Daily poll via `node-cron` + `cds.spawn()`. Time from `SIMPLEFIN_SYNC_TIME` (default 20:00).

**Sync Process:**

1. For each active Provider Connection, decrypt `access_url_enc`
2. `GET /accounts?start-date={today - SIMPLEFIN_LOOKBACK_DAYS}`
3. Check `errors` array → non-empty: `connection_error` alert, `last_sync_status = error`. Non-errored accounts still processed.
4. For each account, match to Provider Account by `external_account_id`
5. Unrecognized accounts → auto-create Provider Account (`card_instance_id = null`), `unmapped_account` alert
6. For each transaction, dedup via ENH-008 (`external_id` match → skip)
7. Insert new transactions
8. Update `last_sync_at`, `last_sync_status = success`

**Retry:** On HTTP failure, retry up to `SIMPLEFIN_RETRY_ATTEMPTS` (default 3) with exponential backoff (2s, 4s, 8s). All retries exhausted → `connection_error` alert.

**Stale Detection:** `last_sync_at` older than `SIMPLEFIN_STALE_DAYS` (default 3) → `stale_data` alert.

**Manual Sync:** "Sync Now" in FRM-010 triggers immediate sync for one connection, same logic as scheduled.

**Unmatched Transaction Backfill:** When Provider Account `card_instance_id` is set from null, all its null-card transactions are backfilled.

**Connection Setup:**

1. User clicks "Add Connection" in FRM-010
2. SimpleFIN setup page opens in new browser tab
3. User connects banks, copies Setup Token
4. User pastes token into FRM-010
5. System claims token, stores encrypted Access URL
6. Provider Connection created with `last_sync_status = never_synced`
7. Accounts populated on first sync

### 4.2 INT-002 — CSV Transaction Import [Interface]

**Parsing:** `papaparse` (D-48) with CSV Format Config rules per issuer. CSV files only — Amex `.xls` exports must be converted to `.csv` before upload.

**Format Auto-Detection:** Resolved from selected card → issuer → CSV Format Config. No config → warning, import blocked.

**Data Mapping:**

| CSV Column (via Config) | Transaction Attribute   | Transform                                                                                              |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------ |
| date column             | `posted_at`             | Parsed per config's `date_format`                                                                      |
| amount column(s)        | `amount`                | Single: parse + sign per `amount_sign`. Split: debit → negative, credit → positive. Strip `$` and `,`. |
| description column      | `raw_description`       | Direct, trimmed                                                                                        |
| cardmember column       | `card_instance_id`      | Match to `Card Instance.cardholder_name`. Fallback to main card.                                       |
| (wizard selection)      | `card_instance_id`      | From step 1 (overridden by cardmember when applicable)                                                 |
| —                       | `source`                | `csv`                                                                                                  |
| —                       | `external_id`           | `null`                                                                                                 |
| —                       | `categorization_status` | `uncategorized` (overridden if user categorizes in wizard)                                             |
| —                       | `is_excluded`           | `false`                                                                                                |

**Status Filtering:** When `status_column`/`status_posted_value` set, only matching rows processed. Others discarded.

**Issuer Format Summary:**

| Issuer     | Headers | Skip Rows | Date Format  | Amount Style                  | Cardmember | Status Column  |
| ---------- | ------- | --------- | ------------ | ----------------------------- | ---------- | -------------- |
| Scotiabank | Yes     | 1         | YYYY-MM-DD   | Single, neg = credit          | No         | Yes ("posted") |
| TD         | No      | 0         | MM/DD/YYYY   | Split debit/credit            | No         | No             |
| CIBC       | No      | 0         | YYYY-MM-DD   | Split debit/credit            | No         | No             |
| Amex       | Yes     | 12        | DD MMM. YYYY | Single with `$`, neg = credit | Yes        | No             |

Actual CSV samples: `design/actual-csvs/`

### 4.3 ENH-008 — Transaction Deduplication [Enhancement]

**Inputs:** Incoming transaction + existing DB transactions.
**Outputs:** `new` | `potential_duplicate`

**Two-Tier Strategy (D-88):**

| Scenario                    | Match Key                                                                                            | Result              | User Action                           |
| --------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------- |
| SimpleFIN → SimpleFIN       | `external_id` exact on same provider account (survives a card remap)                                 | Auto-skip           | None (silent)                         |
| CSV → existing (any source) | `raw_description` (exact, trimmed) + `posted_at` (date only) + `amount` (exact) + `card_instance_id` | Potential duplicate | Side-by-side review, skip or override |
| No match                    | —                                                                                                    | New                 | Imported                              |

**Within-batch rule:** Rows within the same CSV import are NOT deduplicated against each other. Three identical charges in one file = three new transactions.

### 4.4 FRM-003 — CSV Import Wizard [Form]

**Type:** ~~Freestyle SAPUI5 Wizard (`sap.m.Wizard`).~~ FPM custom page over `sap.fe.macros`, keeping the three-step `sap.m.Wizard` (D-341). TransactionService. The review lives in persisted staging rows (D-340), so an unfinished import survives a reload (D-342). Rewritten 2026-12-10: the client JSON model, `ReviewState` and `ClearPropagation` are gone.

**App shape:** `Component` extends `sap.fe.core.AppComponent`. The manifest's one route keeps name `CsvImportWizard` and pattern `CsvImport:?query:`; its target is `sap.fe.core.fpm` with `viewName` `com.financialplanner.csvimportwizard.view.CsvImportWizard` and `contextPath` `/ImportSessions`. The controller extends `BasePageController`. The shell's `CSV_IMPORT` entry (`app/shell/constants.ts`) mounts the app by component, route and hash, as it mounts the FPM `connection-manager`, so the shell does not change. `view/App.view.xml` goes. Annotations live in `app/csv-import-wizard/annotations/`, loaded by `app/csv-import-wizard/index.cds`.

**Step 1 — Upload & Select Card:**

| Element | Control | Behaviour |
| ------- | ------- | --------- |
| Card table | `macros:Table` over `CardInstances`, `@UI.LineItem#ImportCards`, single selection | Cards whose `lifecycleState` ≠ `Closed`, main and supplementary. Columns: Card (`marketCard_ID`, text = market card name) 40%, Cardholder (`cardholderName`) 40%, Import (Criticality DataField over `openImportState`: "In Progress" at criticality 2 when the card has an open session, empty otherwise) 20% |
| Drop zone + file picker | `sap.ui.unified.FileUploader` (`multiple`, `.csv`) inside the drop zone | Files for the selected card only (D-108), read as text in the browser (BR-38) |
| Parse & Review | `Button` | Enabled with ≥1 file and a selected card. Calls `startCsvImport`, binds the page to the returned session and opens Step 2 |

Selecting a card whose `openImportState` is `open` opens the Resume / Discard dialog (BR-53).

**Step 2 — Review:** an `IconTabBar` with three tabs, **New** | **Potential Duplicates** | **Excluded**, whose badges are the session's `newCount`, `duplicateCount` and `excludedCount`. Each tab holds one `macros:Table` over the session's `newRows`, `duplicateRows` or `excludedRows` (BR-47), with the table standards of BR-62.

**New Table** (`@UI.LineItem#New`):

| Column | Source | Editable | Rendering |
| ------ | ------ | -------- | --------- |
| Date | `postedAt` | Yes | Custom column, `Input` |
| Description | `rawDescription` | Yes | Custom column, `Input` |
| Amount | `amount` | Yes | Custom column, `Input`, end-aligned |
| Vendor | `vendor_ID`, pre-filled from the ENH-001 suggestion | Yes | Custom column, `ComboBox` over `/Vendors` |
| Purchase Type | `purchaseType_ID`, pre-filled | Yes | Custom column, `ComboBox` over `/PurchaseTypes` |
| Earning Category | `earningCategory_ID`, pre-filled | Yes | Custom column, `ComboBox` over `/EarningCategories` |
| Card | `cardInstance_ID`, from the cardmember match | Yes | Custom column `cardColumn`, `ComboBox` over the session's `attributionCards`; shown only when `showCardColumn` (BR-63) |
| Clear · Clear All Matching · Undo | Bound actions | — | Inline `DataFieldForAction`s, 34% / 33% / 33% |
| ~~Earning Yield~~ | ~~Computed~~ | ~~No~~ | Dropped until W1-S4 (D-344, BR-25) |

**Narrow screens (D-348):** Description, Amount, Vendor, Purchase Type and the three actions carry `@UI.Importance: #High`; Date, Earning Category and Card carry `#Low`, so at a laptop width the low columns are hidden behind the table's Show Details toggle while the actions stay in the row.

Every editor is read-only on a cleared row. The table toolbar carries Apply to Selected, New Vendor, New Purchase Type and New Earning Category (`mtable:Action`s). Above the table sit `macros:Field`s for `clearedCount`, `newCount` and `clearedAmount`, and a `ProgressIndicator` bound to `progressPercent`.

**Batch Categorization Workflow** (server-side, D-343):

| Action | Behavior |
| ------ | -------- |
| **Clear** | `clear`: confirms the row (read-only). Propagates vendor, PT/subtype and EC to the session's uncleared New rows with the same `raw_description` that carry none of the three (BR-54). |
| **Clear All Matching** | `clearMatching`: clears every uncleared New row with the same `raw_description` that carries any of the three (BR-22). |
| **Undo Clear** | `undoClear`: reopens the row and reverts each row its Clear filled, unless that row changed since (BR-55). |
| **Multi-select Apply** | `applyCsvCategorization`: copies the first selected row's three values onto the other selected rows (BR-58). |
| **Import Uncategorized** | Clear a row with none of the three set → imports as `uncategorized`. |
| **Edit** | A PATCH of date, description, amount or card re-runs ENH-008 and ENH-001 for the row (BR-57). |

**Sort/Group:** By `raw_description` on all three review tables, to cluster identical descriptions (BR-62).

**Running Totals (cleared rows only):** Total amount (`clearedAmount`). ~~Total points, total points value, overall yield.~~ Deferred to W1-S4 (D-344).

**Progress Indicator:** "{N} of {total} cleared": `clearedCount` of `newCount`, and the `ProgressIndicator` at `progressPercent` (BR-64).

**Potential Duplicates Table** (`@UI.LineItem#Duplicate`), side by side:

| Column | Source | Width |
| ------ | ------ | ----- |
| CSV Date | `postedAt` | 8% |
| CSV Description | `rawDescription` | 13% |
| CSV Amount | `amount` | 8% |
| Existing Date | `matchedPostedAt` | 8% |
| Existing Description | `matchedRawDescription` | 13% |
| Existing Amount | `matchedAmount` | 8% |
| Decision | `duplicateDecision`, Criticality DataField: Undecided (2) · Skip (0) · Import Anyway (3) | 13% |
| Skip · Import Anyway · Move to New | Inline `DataFieldForAction`s | 6% · 12% · 11% |

**Narrow screens (D-348):** CSV Date, CSV Description, CSV Amount, Decision and the three actions carry `@UI.Importance: #High`; the three Existing columns carry `#Low` and are hidden behind Show Details at a laptop width. Widths are adjusted so Import Anyway and Move to New show their full labels, still totalling 100% (D-347).

**Excluded Table** (`@UI.LineItem#Excluded`): Row (`sourceRowNumber`) 8%, File (`fileName`) 17%, Field (`errorField`, Criticality DataField at `errorCriticality` = 1) 10%, Raw Cells (`rawLine`) 45%, Move to New (inline action) 20%; plus a Corrected Value custom column (`correctedValue`, `Input`). Correcting the value and pressing Move to New re-decodes the row; a row that now parses moves to New or Potential Duplicates (BR-59).

**Step 3 — Confirm & Save:**

- Four `macros:Field`s over the session: To Import (`toImportCount`: cleared New rows plus Import Anyway duplicates), Duplicates Skipped (`duplicatesSkippedCount`), Excluded (`excludedCount`), Skipped (pending) (`pendingSkippedCount`, the status-filtered rows) (BR-64)
- Save Import calls `save`; it is refused while any duplicate is undecided (BR-60)
- Post-import summary (`MessageStrip`): transaction count, total amount, top vendor, new vendors (BR-37)

**Import History:** ~~Viewable from FRM-003. Records: date, file name, card, transaction count, total amount.~~ Not shown in FRM-003 (D-344); `save` still writes one Import Log row (BR-36).

**Server contract** (TransactionService, Facade/Service/DataService/Validator/Mapper per the shared handler pattern):

| Operation | Binding | Parameters | Returns | Side effects | Errors |
| --------- | ------- | ---------- | ------- | ------------ | ------ |
| `startCsvImport` | Unbound | `cardInstance_ID: UUID @mandatory`, `files: many CsvImportFile` (`fileName: String`, `fileContent: LargeString`) | `ImportSessions` | None; the page binds to the returned session | `csv.cardRequired`, `csv.fileRequired` (400); `ingestion.csv.noFormatConfig`, `ingestion.csv.sessionOpen` (409) |
| PATCH `ImportStagingRows` | Entity | BR-56's writable elements | The row | `#Reevaluate` (BR-57) | `ingestion.csv.rowNotEditable` (409); `csv.rowDateRequired`, `csv.rowAmountInvalid`, `csv.rowDescriptionRequired`, `csv.rowCardRequired`, `csv.rowCardNotAttributable` (400) |
| `clear`, `undoClear`, `clearMatching`, `skip`, `importAnyway` | `ImportStagingRows` | — | — | The entity set `/TransactionService.EntityContainer/ImportSessions` (BR-61, D-346) | `ingestion.csv.actionNotAvailable` (409) |
| `moveToNew` | `ImportStagingRows` | — (an Excluded row's stored `correctedValue`) | — | Same | `ingestion.csv.actionNotAvailable` (409); `csv.correctionRequired`, `ingestion.csv.parseErrorDate`, `ingestion.csv.parseErrorAmount` (400, target `correctedValue`) |
| `applyCsvCategorization` | Unbound | `sourceRow_ID: UUID @mandatory`, `targetRow_IDs: many UUID` | — | None (unbound); the model service refreshes the session binding | `ingestion.csv.applyNeedsTwoRows` (400); `ingestion.csv.actionNotAvailable` (409) |
| PATCH `ImportSessions` | Entity | `wizardStep` (BR-49, BR-53); `rows` and `files` are read-only | The session | None | `ingestion.csv.sessionNotOpen` (409); `ingestion.csv.wizardStepOutOfRange` (400) |
| `discard` | `ImportSessions` | — | — | None; the page returns to Step 1 | `ingestion.csv.sessionNotOpen` (409) |
| `save` | `ImportSessions` | — | `CsvImportSummary` | `in` | `ingestion.csv.sessionNotOpen`, `ingestion.csv.undecidedDuplicates` (409); `csv.noRowsToSave` (400) |

`wrapHandler` failure keys: `ingestion.csv.parseFailed` for `startCsvImport`, `ingestion.csv.saveFailed` for `save`, `ingestion.csv.reviewFailed` for every other operation.

### 4.5 FRM-010 — SimpleFIN Connection Manager [Form]

**Type:** Freestyle SAPUI5 single-page. AdminService.

**Layout:** Connection list at top → select connection → Provider Accounts below.

**Connection List:**

| Column        | Type                                  | Width | Notes                                                                                     |
| ------------- | ------------------------------------- | ----- | ----------------------------------------------------------------------------------------- |
| Display Name  | text                                  | 30%   |                                                                                           |
| Last Sync     | timestamp                             | 20%   |                                                                                           |
| Status        | annotation DataField with Criticality | 15%   | Text from Sync Status Type: Connected (3) / Error (1) / Never Synced (0, no icon) — D-338 |
| Error Message | text                                  | 35%   | Shown when status = error                                                                 |
| Active        | toggle                                | —     | Custom Switch column, last                                                                |

**Provider Account List:**

| Column              | Type     | Notes                |
| ------------------- | -------- | -------------------- |
| Account Name        | text     | From SimpleFIN       |
| External Account ID | text     |                      |
| Card Instance       | dropdown | Map to card instance |
| Active              | toggle   |                      |

**Actions:**

| Action                | Behavior                                                 |
| --------------------- | -------------------------------------------------------- |
| Add Connection        | Opens SimpleFIN setup page (new tab) + paste token field |
| Sync Now              | Immediate sync for selected connection                   |
| Re-authenticate       | Opens SimpleFIN dashboard (new tab)                      |
| Deactivate/Reactivate | Toggle on connections and accounts                       |

---

## 5. Business Rules

### INT-001 — SimpleFIN Sync

| Rule  | Description                                                                                                                      |
| ----- | -------------------------------------------------------------------------------------------------------------------------------- |
| BR-01 | Daily sync at configurable time (default 20:00) via `SIMPLEFIN_SYNC_TIME`.                                                       |
| BR-02 | Lookback window: `today - SIMPLEFIN_LOOKBACK_DAYS` (default 7).                                                                  |
| BR-03 | HTTP failure: retry up to `SIMPLEFIN_RETRY_ATTEMPTS` (default 3), exponential backoff (2s, 4s, 8s).                              |
| BR-04 | Non-empty `errors` array → `connection_error` alert, `last_sync_status = error`. Non-errored accounts still processed.           |
| BR-05 | No sync for `SIMPLEFIN_STALE_DAYS` (default 3) → `stale_data` alert.                                                             |
| BR-06 | Unrecognized accounts: auto-create Provider Account with null card, store transactions with null card, `unmapped_account` alert. |
| BR-07 | Card mapping set on Provider Account → backfill all null-card transactions.                                                      |
| BR-08 | `posted = 0` (pending) transactions discarded (D-42).                                                                            |
| BR-09 | Dedup via `external_id`: exact match on same provider account = auto-skip, silent. Not card-scoped: a remap keeps its ids.        |

### INT-002 — CSV Import

| Rule  | Description                                                                                                      |
| ----- | ---------------------------------------------------------------------------------------------------------------- |
| BR-10 | Format config auto-resolved from card's issuer. No config → warning, blocked.                                    |
| BR-11 | Status column filtering: only rows matching `status_posted_value` processed.                                     |
| BR-12 | Parse failures → Excluded tab with erroneous field in error state. Editable.                                     |
| BR-13 | Whitespace trimmed on all parsed fields.                                                                         |
| BR-14 | Amount normalized: negative = charge, positive = credit/refund.                                                  |
| BR-33 | Supp card attribution: cardmember column matched to `Card Instance.cardholder_name`. User override via dropdown. |
| BR-34 | Amount parsing strips `$` and `,` before decimal conversion.                                                     |
| BR-35 | Column mapping supports column names (headers) and column indices (headerless).                                  |

### ENH-008 — Deduplication

| Rule  | Description                                                                                                                                       |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-15 | SimpleFIN-to-SimpleFIN: `external_id` match = auto-skip, no review.                                                                               |
| BR-16 | All other: `raw_description` (exact, trimmed) + `posted_at` (date only) + `amount` (exact) + `card_instance_id` → potential duplicate for review. |
| BR-17 | User can override any potential duplicate and force import.                                                                                       |

### FRM-003 — CSV Import Wizard

| Rule  | Description                                                                            |
| ----- | -------------------------------------------------------------------------------------- |
| BR-18 | Step 1 requires file + card selection. The card is picked in the Step 1 card table (BR-61, D-341). |
| BR-19 | Three tabs: New, Potential Duplicates, Excluded. Badge counts on labels, from the session (BR-64). |
| BR-20 | New tab pre-populates vendor, PT/subtype, EC from ENH-001 matching, server-side at `startCsvImport` and on re-evaluation (BR-52, BR-57). |
| BR-21 | Clear propagates vendor, PT/subtype, EC to uncleared rows with same `raw_description` that carry none of the three, server-side (BR-54, D-343). |
| BR-22 | "Clear All Matching" bulk-confirms pre-filled rows with same `raw_description`: `clearMatching` (an uncleared New row, else 409 `ingestion.csv.actionNotAvailable`) clears every uncleared New row of the session with that `rawDescription` that carries a vendor, PT or EC (D-343). |
| BR-23 | Undo clear reverts row + all propagated values, server-side (BR-55, D-343). |
| BR-24 | Only cleared rows submitted on Save, plus the Import Anyway duplicates (BR-60). |
| BR-25 | ~~Earning yield per row. Running totals (cleared): amount, points, value, yield.~~ Running total (cleared): amount. Earning yield per row and the points, value and yield totals are deferred to W1-S4 (D-344). |
| BR-26 | On-the-fly creation via value help: Vendors, Purchase Types, Earning Categories. New Vendor, New Purchase Type and New Earning Category buttons on the New table open one custom create dialog; Purchase Type takes Name and Category, because `PurchaseType.category` is mandatory (D-344). |
| BR-27 | Multi-select: apply same vendor/categories to multiple rows, through `applyCsvCategorization` (BR-58). |
| BR-28 | Potential Duplicates: side-by-side, Skip or Import Anyway, or Move to New; Save waits until every one is decided (BR-59, BR-60). |
| BR-36 | Import history log: date, file name, card, count, total amount. Written by `save`; no history view in FRM-003 (D-344). |
| BR-37 | Post-import summary: count, top vendor, new vendors, ~~yield,~~ total (yield deferred to W1-S4, D-344). New vendors are the names of vendors assigned to imported rows whose `createdAt` is at or after the session's `createdAt`; `CsvImportSummary` gains `newVendorNames : many String`. |
| BR-38 | Drag-and-drop upload alongside file picker.                                            |
| BR-47 | Staging entities `ImportSession`, `ImportSessionFile` and `ImportStagingRow` in `db/ingestion/schema.cds`, elements per DM-001 §5.12 … §5.14: `cuid, managed`, no `@odata.draft.enabled` (D-340). `ImportSession.files` and `ImportSession.rows` are compositions, so deleting a session deletes its files and rows. `ImportSession` navigations: `newRows`, `duplicateRows`, `excludedRows` (`rows` whose `bucket` is `'new'`, `'duplicate'` or `'excluded'`) and `attributionCards` (the session's card and every card whose `parentCardInstance` is it, one `or` on-condition). |
| BR-48 | Enums in `db/common/enums.cds`: `ImportSessionState` (`open` · `saved`), `ImportBucket` (`new` · `duplicate` · `excluded`), `DuplicateDecision` (`undecided` · `skip` · `import`). Label code lists (`sap.common.CodeList`, `key code : String(20)`) in `db/reference/schema.cds`, seeded by `db/data/com.financialplanner-<Name>.csv` with exactly: `ImportSessionStateType` `open,In Progress` · `saved,Saved`; `ImportBucketType` `new,New` · `duplicate,Potential Duplicate` · `excluded,Excluded`; `DuplicateDecisionType` `undecided,Undecided` · `skip,Skip` · `import,Import Anyway`. Each is joined by an unmanaged association on `code` (`stateType`, `bucketType`, `duplicateDecisionType`), as `Transaction.categorizationStatusType` is (defects D-036, D-051). |
| BR-49 | `srv/transaction/entities.cds` exposes (restrictions and `@assert.range` in `srv/transaction/annotations.cds`): `ImportSessions`, where only `wizardStep` is writable (`@assert.range: [1, 3]`), and which OData cannot insert or delete; `ImportSessionFiles` `@readonly`, without `fileContent`; `ImportStagingRows`, which OData cannot insert or delete and where only BR-56's elements are writable; and `ImportSessionStateTypes`, `ImportBucketTypes`, `DuplicateDecisionTypes`, `PurchaseCategories` as `@readonly` projections. |
| BR-50 | Calculated in `srv/transaction/calculations.cds` (scalar subqueries, never stored). `ImportSessions`: `newCount`; `clearedCount` (New and `isCleared`); `clearedAmount` (sum of those rows' `amount`, 0 when none); `progressPercent` (`round(clearedCount × 100 ÷ newCount)`, 0 when `newCount` = 0); `duplicateCount`; `undecidedDuplicateCount`; `duplicatesSkippedCount` (decision `skip`); `excludedCount`; `toImportCount` (`clearedCount` + duplicates with decision `import`); `pendingSkippedCount` (sum of the files' `skippedCount`). `ImportStagingRows`: `bucketCriticality` (new 3 · duplicate 2 · excluded 1), `duplicateDecisionCriticality` (undecided 2 · skip 0 · import 3), `errorCriticality` = 1, `matchedPostedAt`, `matchedRawDescription`, `matchedAmount` (from `matchedTransaction`), `fileName` (from `file`), and the action guards `canClear` (New, not cleared), `canUndoClear` (New, cleared), `canDecide` (duplicate), `canMoveToNew` (duplicate or excluded). `CardInstances`: `openImportState` (`'open'` when an `open` session exists for the card, else null), `openImportCriticality` (2 when open, else 0), and `openImportStateType` to `ImportSessionStateTypes` for its text. |
| BR-51 | Removed: the OData actions `parseCsvImport`, `reclassifyCsvRow`, `saveCsvImport`; the types `CsvParseResult`, `CsvClassifiedRow`, `CsvExcludedRow`, `CsvSaveRow`; the `req`-taking entry points `CsvImportService.parse`, `CsvImportService.reclassify`, `CsvImportSaveService.save`; `CsvImportFacade`, `CsvImportSaveValidator`; the message `csv.rowNumberInvalid`. Kept: `CsvImportService.parseFile(request)` unchanged for CNV-001, the corrected-row re-decode (made public for `moveToNew`), and `CsvImportSaveService.writeImport`. |
| BR-52 | `startCsvImport(cardInstance_ID, files)` refuses: no card (`csv.cardRequired`), or no file, or files that together parse to no row at all — empty, or unparseable by the card's format (`csv.fileRequired`), 400, creating nothing (D-347); a card with an `open` session (`ingestion.csv.sessionOpen`), 409; a card whose issuer has no CSV Format Config (`ingestion.csv.noFormatConfig`), 409, creating nothing (BR-10). Otherwise, in one transaction, it creates: an `open` session at `wizardStep` 2; one `ImportSessionFile` per file (`fileName`, `fileContent`, `formatConfigName`, `parsedRowCount`, `skippedCount` from `parseFile`); and one row per parsed row. `new` and `potential_duplicate` rows become `new` and `duplicate` (with `matchedTransaction` and decision `undecided`). They carry the parsed fields, the suggestion and its confidence, and vendor, PT and EC equal to the suggestion, with every user-set flag false. Parse failures become `excluded` rows with `errorField`, `errorMessageKey`, `errorValue`, `correctedValue` = `errorValue` and `rawLine` = the cells joined ", ". `sourceRowNumber` is the line in its own file. `showCardColumn` follows BR-63. Returns the session. |
| BR-53 | One `open` session per card. Selecting a card whose `openImportState` is `open` opens a custom Resume / Discard dialog (`DialogManager`). Resume binds the page to that session and opens its `wizardStep`. Discard calls `discard`, which deletes the session, its files and its rows (D-342), then Step 1 continues. There is no expiry. The page PATCHes `wizardStep` on every step change. |
| BR-54 | `clear` takes an uncleared New row (else 409 `ingestion.csv.actionNotAvailable`) and sets `isCleared`. If the row has a vendor, PT or EC, every other uncleared New row of the session with the same `rawDescription` (exact; trimmed at parse, BR-13) and none of the three gets: the row's three values; all three user-set flags true; `filledBy` = the row; and `priorVendorUserSet`, `priorPurchaseTypeUserSet`, `priorEarningCategoryUserSet` = its flags before the fill. |
| BR-55 | `undoClear` takes a cleared New row (else 409) and clears `isCleared`. Each row with `filledBy` = this row that is uncleared and still holds this row's three values gets null values and its prior flags back. Every row it filled loses `filledBy` and its prior flags. |
| BR-56 | PATCH on `ImportStagingRows` may write `postedAt`, `amount`, `rawDescription`, `cardInstance_ID`, `vendor_ID`, `purchaseType_ID` and `earningCategory_ID` on an uncleared New row, and `correctedValue` on an Excluded row, in an `open` session. Anything else is refused, 409 `ingestion.csv.rowNotEditable`. A null `postedAt`, `amount`, `rawDescription` or `cardInstance_ID` is refused, 400, with `csv.rowDateRequired`, `csv.rowAmountInvalid`, `csv.rowDescriptionRequired` or `csv.rowCardRequired`. A `cardInstance_ID` outside the session's `attributionCards` is refused, 400, `csv.rowCardNotAttributable` (D-347). Writing `vendor_ID`, `purchaseType_ID` or `earningCategory_ID` sets that value's user-set flag (D-343). |
| BR-57 | A PATCH that changes `postedAt`, `amount`, `rawDescription` or `cardInstance_ID` re-runs ENH-008 (BR-16) and ENH-001 for that row in the same request. A match moves it to `duplicate`, with `matchedTransaction` set and decision `undecided`; no match keeps it `new`. The suggestion and its confidence are replaced. Each of vendor, PT and EC whose flag is false takes the new suggestion (null when none); a flagged value is never touched. `@Common.SideEffects #Reevaluate` on those four sources re-reads the row's bucket, suggestion and three values, and also the absolute entity set `/TransactionService.EntityContainer/ImportSessions`, so the session counts and its three tables refresh (D-346). |
| BR-58 | `applyCsvCategorization(sourceRow_ID, targetRow_IDs)`: the page refuses fewer than two selected rows with `msgSelectAtLeastTwo` before calling. The action refuses an empty `targetRow_IDs` (`ingestion.csv.applyNeedsTwoRows`, 400), and any target that is not an uncleared New row of the source's `open` session (`ingestion.csv.actionNotAvailable`, 409). In one transaction it copies the source's vendor, PT and EC, nulls included, onto every target and sets the targets' three flags. |
| BR-59 | `skip` and `importAnyway` take a `duplicate` row (else 409) and set its decision to `skip` or `import`; either can be pressed again to change it. `moveToNew` on a `duplicate` row sets bucket `new`, decision `undecided` and `isCleared` false; the row is then categorised and cleared like any New row. On an `excluded` row, `moveToNew` re-decodes the file line with `correctedValue` in the failed cell. An empty value is refused (`csv.correctionRequired`); a value that still does not parse is refused with `ingestion.csv.parseErrorDate` or `ingestion.csv.parseErrorAmount`, targeting `correctedValue`, and the row stays Excluded. On success the decoded fields fill the row, and BR-57's re-run places it in `new` or `duplicate`. |
| BR-60 | `save` takes an `open` session (else 409 `ingestion.csv.sessionNotOpen`). It is refused, 409 `ingestion.csv.undecidedDuplicates` naming `undecidedDuplicateCount`, while any duplicate is `undecided` (D-343), and refused, 400 `csv.noRowsToSave`, when `toImportCount` is 0. Otherwise, in one transaction: cleared New rows and `import` duplicates become Transactions through `CsvImportSaveMapper.toTransactionInsert` (source `csv`, status as today); one Import Log row is written (card = the session's card, `fileName` = the files' names joined ", " in upload order, `transactionCount`, `totalAmount`, `skippedCount` = `pendingSkippedCount`); the session's rows and files are deleted; `state` becomes `saved` and `importLog` is set. Any failure rolls all of it back and leaves the session open. Returns `CsvImportSummary` (BR-37). |
| BR-61 | The page follows §4.4: `macros:Table`s over `@UI.LineItem#ImportCards`, `#New`, `#Duplicate` and `#Excluded`. Row actions are inline `UI.DataFieldForAction`s with `@Core.OperationAvailable` paths (`in/canClear` for `clear` and `clearMatching`, `in/canUndoClear`, `in/canDecide` for `skip` and `importAnyway`, `in/canMoveToNew`), and `@Common.SideEffects` targeting the absolute entity set `/TransactionService.EntityContainer/ImportSessions`, which re-reads the session counts and all three tables in one batch (D-346). Editors are `Input` and `ComboBox` in `mtable:Column` custom columns only, bound to the row and PATCHing through the page's `$auto` group. Statuses are Criticality DataFields, and read-only values are annotation columns or `macros:Field`. The create dialog (BR-26), the Resume / Discard dialog and confirmations are custom dialogs through `DialogManager`; the Purchase Type Category is a `ComboBox` over `/PurchaseCategories`. |
| BR-62 | Each of the four tables shows a title with its row count, a search field, and personalization of columns, sort and group. The three review tables' `PresentationVariant` sorts by `rawDescription` ascending and groups by it; the card table sorts by card. Annotation columns carry `@HTML5.CssDefaults` widths totalling 100% per LineItem (§4.4); custom columns carry rem widths. `ID`, the `managed` fields, the flags, the guards and the criticality columns are `@UI.Hidden`. `ImportStagingRows` `SelectionFields`: `postedAt`, `rawDescription`, `amount`. |
| BR-63 | `showCardColumn` is true when the session's card has at least one supplementary card and its issuer's CSV Format Config sets `cardmemberColumn` (D-91); `startCsvImport` sets it. A logic class shows or hides the New table's `cardColumn` through the macros Table API: `getPresentationVariant()`, then `setPresentationVariant()` with the Card entry kept in or removed from `Content`; an entry left out is applied hidden. The API is present at 1.136.16 (D-341). The Card `ComboBox` lists `session/attributionCards`: the card and its supplementary cards, each labelled with its cardholder's name so the main and supplementary cards can be told apart (D-347). The default stays BR-33's cardmember match. |
| BR-64 | Counts come from the session (BR-50) and refresh through side effects. Tab badges: `newCount`, `duplicateCount`, `excludedCount`. Above the New table: `macros:Field`s for `clearedCount`, `newCount` and `clearedAmount`, and a `ProgressIndicator` at `progressPercent`. Step 3: four `macros:Field`s, To Import (`toImportCount`), Duplicates Skipped (`duplicatesSkippedCount`), Excluded (`excludedCount`) and Skipped (pending) (`pendingSkippedCount`). `ImportLog.skippedCount` keeps its SPEC-14 meaning, the status-filtered rows; no Import Log column is added. |
| BR-65 | The page holds no `sap.m.Table`, `ObjectStatus`, `ObjectNumber`, or `Text` bound to a data value. With Project Tracker `UI5-CARVEOUTS` built and no approvals register present, `lintBannedControls.ts` reports 0 findings for the whole module. The build's last step adds `"lint:banned-controls": "tsx \"../Standards (Technical + Linting)/scripts/lintBannedControls.ts\""` to `Financial Planner/package.json` and `npm run lint:banned-controls` to the end of its `lint` chain (D-345). |

### FRM-010 — SimpleFIN Connection Manager

| Rule  | Description                                                                |
| ----- | -------------------------------------------------------------------------- |
| BR-29 | Add connection: SimpleFIN setup page (new tab) + paste token.              |
| BR-30 | Card mapping dropdown on Provider Account. Update triggers BR-07 backfill. |
| BR-31 | Sync Now: immediate sync, same retry logic as scheduled (BR-03).           |
| BR-32 | Deactivated connections skipped during daily sync.                         |
| BR-39 | `lastSyncStatus` stays the `LastSyncStatus` enum column. No column is renamed or retyped and no ingestion code changes (D-45, D-338). |
| BR-40 | Code list `SyncStatusType` (`sap.common.CodeList`, `key code : String(20)`) in `db/reference/schema.cds`, seeded by `db/data/com.financialplanner-SyncStatusType.csv` with exactly `success,Connected` · `error,Error` · `never_synced,Never Synced`. |
| BR-41 | `ProviderConnection` gains the unmanaged association `lastSyncStatusType : Association to SyncStatusType on lastSyncStatusType.code = lastSyncStatus`. |
| BR-42 | `AdminService` exposes `SyncStatusTypes` as a `@readonly` projection. New `srv/admin/calculations.cds`, loaded from `srv/admin-service.cds`, extends the `ProviderConnections` projection with `lastSyncStatusCriticality : Integer` = `case lastSyncStatus when 'success' then 3 when 'error' then 1 else 0 end`, never null. |
| BR-43 | In `app/connection-manager/annotations/connections.cds`: `lastSyncStatus` gets `@Common: { Text: lastSyncStatusType.name, TextArrangement: #TextOnly }`; `SyncStatusTypes.code` gets `@UI.Hidden` and `@Common: { Text: name, TextArrangement: #TextOnly }`; `lastSyncStatusCriticality` is `@UI.Hidden`; the `LineItem` gains a `UI.DataField` for `lastSyncStatus` with `Criticality: lastSyncStatusCriticality`, third. Order and widths: Display Name 30%, Last Sync 20%, Status 15%, Error Message 35% (sum 100%); the Active custom Switch column stays last. |
| BR-44 | Deleted: the `statusColumn` custom column, `model/formatter.ts`, `SYNC_STATUS` in `model/constants.ts`, and the i18n keys `colStatus`, `statusSuccess`, `statusError`, `statusNeverSynced`; with them `test/unit/formatter.qunit.ts`, its import in `test/unit/unitTests.qunit.ts`, `formatStatusTextKey` in `test/support/connectionFakes.ts` and `SYNC_STATUS_CODE` in `test/data/constants.ts`. The journey's pinned column order (`CONNECTIONS_COLUMNS`) follows BR-43. |
| BR-45 | The status icon is FE's criticality icon; Never Synced (criticality 0) shows no icon instead of the grey one. Accepted UX change (Sandro, 2026-12-10). |
| BR-46 | `ConnectionManager.view.xml` holds no `sap.m.ObjectStatus`. With Project Tracker `UI5-CARVEOUTS` built, `lintBannedControls.ts` reports no finding in `app/connection-manager/`: its two `Switch`es and one `ComboBox` sit in `macros:Table` custom columns. |

---

## 6. Error Handling

| Condition                              | Response                                             | i18n Key Pattern                      |
| -------------------------------------- | ---------------------------------------------------- | ------------------------------------- |
| SimpleFIN HTTP failure (after retries) | `connection_error` alert, `last_sync_status = error` | `ingestion.simplefin.connectionError` |
| SimpleFIN `errors` array non-empty     | `connection_error` alert with institution name       | `ingestion.simplefin.bankError`       |
| No sync for N days                     | `stale_data` alert                                   | `ingestion.simplefin.staleData`       |
| Unrecognized SimpleFIN account         | Auto-create + `unmapped_account` alert               | `ingestion.simplefin.unmappedAccount` |
| Access token invalid                   | `connection_error` alert, prompt re-setup            | `ingestion.simplefin.invalidToken`    |
| No CSV Format Config for issuer        | Warning, import blocked: `startCsvImport` refused (409), no session created (D-340) | `ingestion.csv.noFormatConfig`        |
| CSV row parse failure                  | Row to Excluded tab, field in error state            | ~~`ingestion.csv.parseError`~~ `ingestion.csv.parseErrorDate`, `ingestion.csv.parseErrorAmount` (the keys in `messages.properties`) |
| CSV file empty or unreadable           | `startCsvImport` refused (400), no session created (BR-52, D-347) | ~~`ingestion.csv.invalidFile`~~ `csv.fileRequired` |
| Card already has an open import | `startCsvImport` refused (409) | `ingestion.csv.sessionOpen` |
| Import already saved | `save`, `discard` or a PATCH refused (409) | `ingestion.csv.sessionNotOpen` |
| PATCH sets a wizard step outside 1 to 3 | Refused (400) (BR-49) | `ingestion.csv.wizardStepOutOfRange` |
| Row action on a row in the wrong bucket or state | Refused (409); FE also disables the action through `Core.OperationAvailable` | `ingestion.csv.actionNotAvailable` |
| PATCH of a non-editable row or element | Refused (409) | `ingestion.csv.rowNotEditable` |
| Save with undecided potential duplicates | Refused (409), names how many remain | `ingestion.csv.undecidedDuplicates` |
| Save with nothing to import | Refused (400) | `csv.noRowsToSave` |
| No card selected | `startCsvImport` refused (400), no session created (BR-52) | `csv.cardRequired` |
| PATCH clears a row's date, amount, description or card | Refused (400) (BR-56) | `csv.rowDateRequired`, `csv.rowAmountInvalid`, `csv.rowDescriptionRequired`, `csv.rowCardRequired` |
| PATCH sets a card outside the import's attribution cards | Refused (400) (BR-56, D-347) | `csv.rowCardNotAttributable` |
| Apply to Selected with fewer than two rows | Page warning before the call; the action refuses an empty target list (400) | `msgSelectAtLeastTwo` (app), `ingestion.csv.applyNeedsTwoRows` |
| Excluded correction empty | `moveToNew` refused (400) | `csv.correctionRequired` |
| Unexpected failure in a staging operation | `wrapHandler` 500 | `ingestion.csv.parseFailed` (start), `ingestion.csv.saveFailed` (save), `ingestion.csv.reviewFailed` (others) |

---

## 7. Open Items

| OI    | Resolution                                                                                                |
| ----- | --------------------------------------------------------------------------------------------------------- |
| OI-06 | Three alert types defined: `connection_error`, `stale_data`, `unmapped_account`. Seed values for SPEC-06. |

---

## 8. Functional Unit Tests

### FUT-001: Daily SimpleFIN sync ingests new transactions

**Covers:** INT-001, ENH-008

**Preconditions:**

- Provider Connection active, last synced yesterday
- Provider Account mapped to Amex Cobalt
- 3 new transactions posted since last sync

**Steps:**

1. Scheduled sync fires at configured time
2. System calls SimpleFIN API with lookback window
3. 3 transactions returned, none match existing `external_id`

**Expected Result:**

- 3 Transaction records created: `source = simplefin`, `categorization_status = uncategorized`, correct `card_instance_id`
- `last_sync_at` updated, `last_sync_status = success`

---

### FUT-002: SimpleFIN sync skips duplicates via external_id

**Covers:** INT-001, ENH-008

**Preconditions:**

- 5 transactions returned, 3 already exist with matching `external_id`

**Steps:**

1. Sync processes 5 transactions through dedup

**Expected Result:**

- 2 new transactions created, 3 silently skipped
- No user interaction

---

### FUT-003: SimpleFIN connection error generates alert

**Covers:** INT-001

**Preconditions:**

- Provider Connection active, bank requires re-authentication

**Steps:**

1. Sync fires, API response contains non-empty `errors` array

**Expected Result:**

- `connection_error` alert with institution name
- `last_sync_status = error`
- Non-errored accounts in same response still processed

---

### FUT-004: Stale data alert after 3 days

**Covers:** INT-001

**Preconditions:**

- Provider Connection `last_sync_at` = 4 days ago, status = error

**Steps:**

1. Daily check evaluates stale threshold

**Expected Result:**

- `stale_data` alert referencing the connection

---

### FUT-005: Unmatched SimpleFIN account auto-creates Provider Account

**Covers:** INT-001

**Preconditions:**

- User linked new bank account in SimpleFIN
- No Provider Account for returned `account.id`

**Steps:**

1. Sync returns transactions for unknown account

**Expected Result:**

- Provider Account created with `card_instance_id = null`
- Transactions stored with `card_instance_id = null`
- `unmapped_account` alert

---

### FUT-006: Card mapping backfills queued transactions

**Covers:** INT-001, FRM-010

**Preconditions:**

- 10 transactions with `card_instance_id = null` on unmapped Provider Account

**Steps:**

1. User maps Provider Account to Card Instance in FRM-010

**Expected Result:**

- All 10 transactions updated with new `card_instance_id`

---

### FUT-007: SimpleFIN sync retries on HTTP failure

**Covers:** INT-001

**Preconditions:**

- Provider Connection active, SimpleFIN returning 500 errors

**Steps:**

1. First call fails → retry after 2s → fails → retry after 4s → fails → retry after 8s → fails

**Expected Result:**

- 3 retries attempted per `SIMPLEFIN_RETRY_ATTEMPTS`
- `connection_error` alert after all retries exhausted

---

### FUT-008: CSV import happy path

**Covers:** INT-002, ENH-008, FRM-003

**Preconditions:**

- CSV Format Config exists for Scotiabank
- Scotia Gold Amex card instance exists
- CSV with 20 posted transactions, none in system

**Steps:**

1. Upload CSV, select Scotia Gold Amex
2. All 20 land in New tab
3. Categorize first "cineplex" row, clear → second cineplex auto-fills
4. Clear all remaining rows
5. Save

**Expected Result:**

- 20 transactions created: `source = csv`, correct card, assigned categories
- Progress showed "20 of 20 cleared"
- Post-import summary displayed
- Import log entry created
- The session is `saved` with `importLog` set; its staging rows and files are gone (BR-60, D-342)

---

### FUT-009: CSV dedup flags potential duplicates

**Covers:** INT-002, ENH-008, FRM-003

**Preconditions:**

- 5 of 15 CSV rows match existing transactions (description + date + amount + card)

**Steps:**

1. Upload CSV
2. Tabs show: New (10), Potential Duplicates (5), Excluded (0)
3. Review duplicates side-by-side, skip 4, import 1

**Expected Result:**

- 11 transactions created (10 new + 1 override)
- Step 3 showed Duplicates Skipped 4 (BR-64)

---

### FUT-010: CSV parsing failure in Excluded tab

**Covers:** INT-002, FRM-003

**Preconditions:**

- CSV with 15 rows, 2 have malformed dates

**Steps:**

1. Upload CSV
2. 2 rows in Excluded tab, date field in error state
3. Correct one date → moves to New tab
4. Clear and save

**Expected Result:**

- Corrected row imported, uncorrected row not imported

---

### FUT-011: Clear propagation and undo

**Covers:** FRM-003

**Preconditions:**

- CSV with 8 rows, 5 share `raw_description` "AMZN MKTP US"
- Journey tier: the open session is seeded (D-343)

**Steps:**

1. Categorize first Amazon row: Vendor=Amazon, PT=Shopping, EC=Online Shopping
2. Clear → 4 matching rows auto-fill
3. Reload the page and Resume the import
4. Undo clear

**Expected Result:**

- After the reload the first row is still cleared and the 4 rows still filled
- First row reverts to uncleared, editable
- 4 propagated rows revert to pre-propagation state

---

### FUT-012: Three identical charges not auto-skipped

**Covers:** ENH-008, FRM-003

**Preconditions:**

- CSV with 3 rows: same description "todoist", same date, same amount $10.00

**Steps:**

1. Upload CSV (first import, no existing matches)
2. All 3 in New tab
3. Clear all three, save

**Expected Result:**

- 3 separate transactions created

---

### FUT-013: Manual sync from FRM-010

**Covers:** INT-001, FRM-010

**Preconditions:**

- Provider Connection active, healthy

**Steps:**

1. Click "Sync Now" on connection in FRM-010

**Expected Result:**

- Immediate sync with same logic as scheduled
- `last_sync_at` updated

---

### FUT-014: Add new SimpleFIN connection

**Covers:** FRM-010

**Preconditions:**

- User has SimpleFIN account with Setup Token

**Steps:**

1. Click "Add Connection"
2. SimpleFIN page opens in new tab
3. Paste Setup Token
4. System claims token, stores encrypted Access URL

**Expected Result:**

- Provider Connection created: `last_sync_status = never_synced`
- Accounts populated on first sync

---

### FUT-015: Amex CSV with supplementary card attribution

**Covers:** INT-002, FRM-003

**Preconditions:**

- Amex Cobalt with 2 supplementary cards (Karl, Maya)
- All three have `cardholder_name` populated
- Amex CSV with transactions from all three cardholders

**Steps:**

1. Upload CSV, select Amex Cobalt
2. Card column appears (supp cards detected)
3. System defaults: "SANDRO SERYANI" → main, "KARL SERYANI" → Supp 1, "MAYA FOUNEV" → Supp 2
4. Review, clear, save

**Expected Result:**

- Transactions attributed to correct card instances per cardmember
- Each row's Card dropdown listed Amex Cobalt and its two supplementary cards only (BR-63)

---

### FUT-016: Sync status label and criticality served by AdminService

**Covers:** FRM-010

**Preconditions:**

- Three Provider Connections, one each with `lastSyncStatus` = `success`, `error`, `never_synced` (OData integration tier, `cds.test` + SQLite)

**Steps:**

1. Read `ProviderConnections` with `$expand=lastSyncStatusType`
2. Read `$metadata`

**Expected Result:**

- `lastSyncStatusCriticality` is 3 / 1 / 0 for `success` / `error` / `never_synced`
- `lastSyncStatusType/name` is Connected / Error / Never Synced respectively
- `$metadata` carries `Common.Text` → `lastSyncStatusType/name` on `lastSyncStatus`, and `Common.Text` → `name` on `SyncStatusTypes/code` (contract assertions, as `test/integration/transaction/tests/transactionActions.test.ts` makes for categorization status)

---

### FUT-017: Connections table renders status from annotations

**Covers:** FRM-010

**Preconditions:**

- A never-synced Provider Connection in the journey seed. `test/journey/data/` holds no `ProviderConnection` rows today, so the story adds `test/journey/data/com.financialplanner-ProviderConnection.csv` with one row, `lastSyncStatus = never_synced`

**Steps:**

1. Open Connection Manager through the shell (the existing OPA5 journey)

**Expected Result:**

- The connections table columns read, in order: Display Name, Last Sync, Status, Error Message, Active (BR-43)
- The never-synced connection's Status cell reads "Never Synced"

---

### FUT-018: No banned control left in Connection Manager

**Covers:** FRM-010

**Preconditions:**

- Project Tracker `UI5-CARVEOUTS` (Project Tracker SPEC-14) built, so `macros:Table` custom-column inputs are exempt

**Steps:**

1. Run `lintBannedControls.ts` from `Financial Planner/`

**Expected Result:**

- No finding under `app/connection-manager/` (BR-46)

---

### FUT-019: Resume or discard an open import

**Covers:** FRM-003

**Preconditions:**

- Journey seed: card "Journey Amex" with an `open` ImportSession at `wizardStep` 2 holding 3 New rows

**Steps:**

1. Open CSV Import through the shell
2. Select Journey Amex in the card table; choose Resume
3. Return to Step 1, select Journey Amex again; choose Discard

**Expected Result:**

- Before step 2, Journey Amex's Import cell reads "In Progress"
- Selecting the card opens the Resume / Discard dialog; Resume opens Step 2 with New (3)
- After Discard, Journey Amex's Import cell is empty and Step 1 stays open

---

### FUT-020: Editing a row refreshes its suggestion

**Covers:** FRM-003, ENH-001

**Preconditions:**

- Journey seed: an open session with a New row "UNKNOWN SHOP", no vendor, no flags set; the journey MerchantPattern "PADEL HAUS TORONTO" (`starts_with`) points at vendor Padel Haus
- The bucket move is asserted in FUT-029: the journey Transaction seed has no card, so no natural-key match is possible there

**Steps:**

1. Resume the session
2. Change the row's Description to "PADEL HAUS TORONTO DEC"

**Expected Result:**

- Without a reload, the row's Vendor reads Padel Haus (BR-57)
- The row stays in the New table

---

### FUT-021: A value the user set survives re-evaluation

**Covers:** FRM-003, ENH-001

**Preconditions:**

- Journey seed as FUT-020, with a second New row "ANOTHER SHOP", no values set

**Steps:**

1. Resume the session
2. Set the row's Purchase Type to a seeded purchase type other than Padel Haus's usual one
3. Change its Description to "PADEL HAUS TORONTO DEC"

**Expected Result:**

- Vendor becomes Padel Haus
- Purchase Type keeps the user's choice (BR-56, BR-57, D-343)

---

### FUT-022: Save is blocked while a duplicate is undecided

**Covers:** FRM-003, ENH-008

**Preconditions:**

- Journey seed: an open session with one cleared New row and two `duplicate` rows, both `undecided`

**Steps:**

1. Resume the session and go to Step 3
2. Press Save Import
3. Back in Potential Duplicates, Skip one row and Import Anyway the other; return to Step 3

**Expected Result:**

- Step 2 is refused with "Decide 2 potential duplicates before saving" (`ingestion.csv.undecidedDuplicates`); nothing is imported
- The Decision cells read Skip and Import Anyway
- Step 3 reads To Import 2, Duplicates Skipped 1 (the save itself is FUT-030's: a journey must not write transactions other journeys read)

---

### FUT-023: Review tables meet the table standards

**Covers:** FRM-003

**Preconditions:**

- Journey seed: an open session with rows in all three buckets, two New rows sharing a description

**Steps:**

1. Resume the session
2. Open each tab

**Expected Result:**

- Each table's title carries its row count, and each shows a search field and the personalization button
- The New table groups the two shared-description rows under that description, with descriptions ascending
- Potential Duplicates columns read, in order: CSV Date, CSV Description, CSV Amount, Existing Date, Existing Description, Existing Amount, Decision, then the three actions

---

### FUT-024: Card column follows the card's supplementary cards

**Covers:** FRM-003, INT-002

**Preconditions:**

- Journey seed: Journey Amex (Amex issuer, whose format sets `cardmemberColumn`) with one supplementary card, and an open session with `showCardColumn` true; Journey Scotia (no supplementary card) with an open session with `showCardColumn` false

**Steps:**

1. Resume the Journey Amex session; open a New row's Card dropdown
2. Return to Step 1 and resume the Journey Scotia session

**Expected Result:**

- Journey Amex: the Card column shows, and the dropdown lists exactly Journey Amex and its supplementary card (BR-63)
- Journey Scotia: no Card column

---

### FUT-025: Counts follow the review

**Covers:** FRM-003

**Preconditions:**

- Journey seed: an open session with 3 New rows (one cleared, amount −25.00; one uncleared at −10.00), 2 duplicates (one `skip`, one `import`), 1 Excluded row, and files whose `skippedCount` totals 4

**Steps:**

1. Resume the session
2. Clear the −10.00 row
3. Go to Step 3

**Expected Result:**

- At step 1: badges New (3), Potential Duplicates (2), Excluded (1); cleared 1 of 3; cleared total −25.00
- After step 2: cleared 2 of 3; cleared total −35.00; the `ProgressIndicator` at 67
- Step 3 reads To Import 3, Duplicates Skipped 1, Excluded 1, Skipped (pending) 4 (BR-64)

---

### FUT-026: startCsvImport builds a session from the uploaded files

**Covers:** INT-002, ENH-008, ENH-001, FRM-003

**Preconditions:**

- OData integration tier (`cds.test` + SQLite): a Scotiabank card instance with no open session; a persisted transaction equal to row 2 of a Scotiabank CSV with 4 data rows and 1 pending row; row 4 has a malformed date; a MerchantPattern matches row 1
- A second card whose issuer has no CSV Format Config

**Steps:**

1. POST `startCsvImport` with the Scotiabank card and the file
2. POST `startCsvImport` with the second card and the file

**Expected Result:**

- Step 1 returns an `open` session at `wizardStep` 2 with `showCardColumn` false
- One file: `formatConfigName` "Scotiabank CSV Export", `parsedRowCount` 4, `skippedCount` 1
- Row 1 `new`, with vendor = the suggestion and every flag false; row 2 `duplicate`, `matchedTransaction` = the persisted transaction, decision `undecided`; row 4 `excluded`, `errorField` `date`, `correctedValue` = `errorValue`
- `newCount` 2, `duplicateCount` 1, `excludedCount` 1, `pendingSkippedCount` 1
- Step 2 is refused, 409 `ingestion.csv.noFormatConfig`, and creates no session

---

### FUT-027: One open session per card

**Covers:** FRM-003

**Preconditions:**

- OData integration tier: card A with an `open` session holding files and rows; card B with none

**Steps:**

1. POST `startCsvImport` for card A
2. Invoke `discard` on A's session
3. POST `startCsvImport` for card A again
4. Read `CardInstances` A and B with `$expand=openImportStateType`

**Expected Result:**

- Step 1 is refused, 409 `ingestion.csv.sessionOpen`
- After step 2, no session, file or staging row with the old session's ID remains
- Step 3 succeeds
- A: `openImportState` `open`, `openImportCriticality` 2, text "In Progress"; B: null and 0

---

### FUT-028: Row actions follow their contract

**Covers:** FRM-003

**Preconditions:**

- OData integration tier: an open session with New rows R1 "AMZN MKTP US" (vendor V, PT P, EC E), R2 and R3 "AMZN MKTP US" (none), R4 "AMZN MKTP US" (vendor W only), R5 "COFFEE" (none); one `duplicate` D1; one `excluded` X1 with a date error

**Steps:**

1. `applyCsvCategorization(R1, [R5])`; `applyCsvCategorization(R1, [])`
2. `clear` R1
3. PATCH R2 `earningCategory_ID` = E2; `undoClear` R1
4. `clearMatching` on R4
5. `skip` D1; `importAnyway` D1; `moveToNew` D1
6. PATCH X1 `correctedValue` = "not a date", `moveToNew` X1; PATCH it to "2026-11-03", `moveToNew` X1
7. `clear` on a `duplicate` row

**Expected Result:**

- Step 1: R5 holds V, P, E with three flags set; the empty target list is refused, 400 `ingestion.csv.applyNeedsTwoRows`
- Step 2: R1 cleared; R2 and R3 hold V, P, E, flags set, `filledBy` R1; R4 unchanged
- Step 3: R1 uncleared; R3 back to null values with its flags false; R2 keeps V, P, E2; neither has `filledBy`
- Step 4: R1, R2 and R4 cleared; R3 (none set) not
- Step 5: decision `skip`, then `import`, then D1 is `new` and `undecided`
- Step 6: the first `moveToNew` is refused, 400 `ingestion.csv.parseErrorDate`, X1 stays `excluded`; the second moves X1 to `new`
- Step 7: refused, 409 `ingestion.csv.actionNotAvailable`

---

### FUT-029: A row edit re-evaluates dedup and categorization

**Covers:** FRM-003, ENH-008, ENH-001

**Preconditions:**

- OData integration tier: a persisted transaction on card A ("NETFLIX.COM", 2026-11-01, −16.99); a MerchantPattern "NETFLIX" → vendor Netflix; an open session on A with New row R ("NETFLX", 2026-11-01, −16.99, nothing set) and New row S ("NETFLX", 2026-11-02, −16.99) whose purchase type the user set

**Steps:**

1. PATCH R `rawDescription` = "NETFLIX.COM"
2. PATCH S `rawDescription` = "NETFLIX.COM"
3. PATCH S `postedAt` = null
4. Clear a third New row, then PATCH its `amount`

**Expected Result:**

- R is `duplicate`, `matchedTransaction` = the persisted transaction, decision `undecided`, vendor Netflix (BR-57)
- S stays `new`; vendor Netflix; its purchase type unchanged
- Step 3 is refused, 400 `csv.rowDateRequired`
- Step 4 is refused, 409 `ingestion.csv.rowNotEditable`

---

### FUT-030: Save imports, logs and clears the staging rows in one transaction

**Covers:** FRM-003, INT-002

**Preconditions:**

- OData integration tier: an open session on card A with files "nov.csv" and "dec.csv" (`skippedCount` 1 and 2); New rows N1 cleared (−40.00, vendor Amazon), N2 cleared (−10.00, vendor "Corner Cafe", created after the session), N3 uncleared; duplicates D1 `import` (−5.00, vendor Amazon) and D2 `skip`; one Excluded row
- A second open session with one `undecided` duplicate; a third whose rows are all uncleared

**Steps:**

1. Invoke `save` on the second and third sessions
2. Invoke `save` on the first session with the Import Log insert made to throw; then again normally

**Expected Result:**

- Step 1: refused, 409 `ingestion.csv.undecidedDuplicates` naming 1, and 400 `csv.noRowsToSave`
- Failed save: no transaction or Import Log written; the session is still `open` with its rows and files
- Normal save: 3 transactions (N1, N2, D1), `source = csv`; one Import Log with `fileName` "nov.csv, dec.csv", `transactionCount` 3, `totalAmount` −55.00, `skippedCount` 3; the session `saved` with `importLog` set; no staging row or file of it left
- Summary: `transactionCount` 3, `totalAmount` −55.00, `topVendorName` Amazon, `newVendorNames` ["Corner Cafe"] (BR-37)

---

### FUT-031: `$metadata` carries the session contract and none of the removed actions

**Covers:** FRM-003

**Preconditions:**

- OData integration tier

**Steps:**

1. Read `$metadata`

**Expected Result:**

- No `parseCsvImport`, `reclassifyCsvRow`, `saveCsvImport`, `CsvParseResult`, `CsvClassifiedRow`, `CsvExcludedRow` or `CsvSaveRow`
- `startCsvImport` and `applyCsvCategorization` unbound; `clear`, `undoClear`, `clearMatching`, `skip`, `importAnyway`, `moveToNew` bound to `ImportStagingRows`; `discard` and `save` bound to `ImportSessions`
- `Common.Text` on `ImportStagingRows/duplicateDecision` → `duplicateDecisionType/name` and on `CardInstances/openImportState` → `openImportStateType/name` (contract assertions, as FUT-016)

---

### FUT-032: No banned control left in the module

**Covers:** FRM-003

**Preconditions:**

- Project Tracker `UI5-CARVEOUTS` (Project Tracker SPEC-14), FRM-010 (D-338) and FRM-001 (D-339) built; no approvals register in the module

**Steps:**

1. Run `lintBannedControls.ts` from `Financial Planner/`

**Expected Result:**

- 0 findings, exit 0 (BR-65)

---

### FUT-033: `lint:banned-controls` runs in the lint chain

**Covers:** FRM-003

**Preconditions:**

- Script tier: `test/script/tests/bannedControlsChain.test.ts` (D-345)

**Steps:**

1. Read `Financial Planner/package.json`
2. Run `npm run lint:doc-claims` from `Financial Planner/`

**Expected Result:**

- `lint:banned-controls` runs the shared `lintBannedControls.ts`, and the `lint` chain contains `npm run lint:banned-controls`
- `lint:doc-claims` passes: `CODING_STANDARDS.md` names a script the planner has

---

## 9. Cross-Spec Notes

| Target Spec                      | Note                                                                                                                                                                                                                        |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SPEC-02 (Transaction Processing) | Spending Goals should support ad-hoc "block" tagging for trip/event expenses.                                                                                                                                               |
| SPEC-06 (Reference Data & Seed)  | System Config entity seeded. Alert Type seed values: `connection_error`, `stale_data`, `unmapped_account`. CSV Format Config entries for 4 issuers.                                                                         |
| SPEC-09 (Goals)                  | "Block" concept = spending Goal with short time window. Design for ad-hoc trip tagging.                                                                                                                                     |
| SPEC-14 (Historical Backfill)    | Uses INT-002 infrastructure. Actual CSV samples in `design/actual-csvs/`. Validate all issuer formats during that workshop.                                                                                                 |
| SPEC-14 (Historical Backfill)    | **Amendments from SPEC-14:** (1) FRM-003: add multi-file upload with same-card restriction (D-108). (2) Import Log: add `skipped_count` (integer). (3) System Config: add `SIMPLEFIN_CONNECTION_DATE` (date, default null). |
| Project Tracker SPEC-14 (`UI5-CARVEOUTS`) | Prerequisite of the FRM-010 rework (D-338): its custom-column input carve-out clears the two `Switch`es and the `ComboBox`, leaving BR-46's ObjectStatus as the only finding this spec removes. |
| Project Tracker SPEC-14 (`UI5-CARVEOUTS`) | Prerequisite of the FRM-003 rework (D-341): its carve-outs allow the New table's `Input` and `ComboBox` editors and the Excluded table's `Input` in custom columns, and the create dialog's inputs. |
| SPEC-02 (Transaction Processing) | FRM-003's save writes an accepted suggestion as `user_corrected` (`CsvImportSaveMapper._deriveStatus`) and teaches no MerchantPattern (`csvImportSaveService.ts`), so ENH-001's learning never sees a CSV import. Logged, not designed (D-340). |
| SPEC-03 (Card Lifecycle)         | `LifecycleState` values are capitalised (`Closed`). FRM-003's old Step 1 filter `lifecycleState NE 'closed'` matched nothing and offered closed cards; the card table's `ne 'Closed'` fixes it (D-341). |
| SPEC-14 (Historical Backfill)    | CNV-001 calls `CsvImportService.parseFile` directly; the wizard's OData actions are gone (D-340). BUILD_PLAN runs it after the FRM-003 rework (§6.3 Prompt 6). |
| UX Persona                       | Explore keyboard-driven review flow for FRM-003 during build.                                                                                                                                                               |

---

_This spec traces to [Business Architecture](../BUSINESS_ARCHITECTURE.md) objects INT-001, INT-002, ENH-008, FRM-003, FRM-010 and [Data Model](../DATA_MODEL.md) entities listed in §3. New decisions D-87–D-91 logged, amended by D-338 and D-340 … D-345, in [Decisions Log](../user-profile/DECISIONS_LOG.md)._
