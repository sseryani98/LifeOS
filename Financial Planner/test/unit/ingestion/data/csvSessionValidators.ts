// Inputs for the staging-session validators: the start request, row PATCH
// payloads, apply targets and corrections. Ids are synthetic.

import type { CsvSessionSaveValidator } from "../../../../srv/modules/ingestion/csvSessionSaveValidator.js";
import type { CsvStartRequest, CsvValidationError } from "../../../../srv/modules/ingestion/types.js";

/** The session counts the save validator judges. */
type SessionToSave = Parameters<typeof CsvSessionSaveValidator.validateSessionToSave>[0];

/** The card Step 1 selected. */
export const START_CARD_ID = "c5e0aaaa-0000-4000-8000-000000000001";

/** One uploaded file, as Step 1 sends it. */
export const START_FILE = {
  fileName: "scotia-nov.csv",
  fileContent: "Filter,Date,Description,Sub-description,Status,Type of Transaction,Amount\n",
};

/** A complete start request: a card and one file. */
export const START_REQUEST = {
  cardInstance_ID: START_CARD_ID,
  files: [START_FILE],
} satisfies CsvStartRequest;

/** Two files for the same card, which is still one session. */
export const START_REQUEST_TWO_FILES = {
  cardInstance_ID: START_CARD_ID,
  files: [START_FILE, { ...START_FILE, fileName: "scotia-dec.csv" }],
} satisfies CsvStartRequest;

/** No card and no file: both gaps must be reported in one round trip. */
export const START_REQUEST_EMPTY = {
  cardInstance_ID: null,
  files: [],
} satisfies CsvStartRequest;

/** Card chosen, file list absent. */
export const START_REQUEST_NO_FILES = {
  cardInstance_ID: START_CARD_ID,
  files: null,
} satisfies CsvStartRequest;

/** File chosen, card left as an empty string by the page. */
export const START_REQUEST_BLANK_CARD = {
  cardInstance_ID: "",
  files: [START_FILE],
} satisfies CsvStartRequest;

/** A PATCH that edits every writable New-row value with real values. */
export const ROW_PATCH_FULL = {
  postedAt: "2026-11-03",
  amount: -12.5,
  rawDescription: "NETFLIX.COM",
  cardInstance_ID: START_CARD_ID,
  vendor_ID: null,
  purchaseType_ID: null,
  earningCategory_ID: null,
};

/** A PATCH that only re-categorises, so no parsed value is in play. */
export const ROW_PATCH_CATEGORY_ONLY = {
  vendor_ID: "c5e0bbbb-0000-4000-8000-000000000001",
};

/** The four parsed values, each emptied, paired with the key its refusal carries. */
export const ROW_PATCH_NULL_REFUSALS = [
  { field: "postedAt", messageKey: "csv.rowDateRequired" },
  { field: "amount", messageKey: "csv.rowAmountInvalid" },
  { field: "rawDescription", messageKey: "csv.rowDescriptionRequired" },
  { field: "cardInstance_ID", messageKey: "csv.rowCardRequired" },
] as const satisfies readonly CsvValidationError[];

/** One PATCH emptying all four parsed values at once. */
export const ROW_PATCH_ALL_NULL = {
  postedAt: null,
  amount: null,
  rawDescription: null,
  cardInstance_ID: null,
};

/** A supplementary card under the start card, so the session attributes rows to both. */
export const START_SUPP_CARD_ID = "c5e0aaaa-0000-4000-8000-000000000002";

/** The cards the start card's session may attribute a row to: the card and its supplementary. */
export const ATTRIBUTION_CARD_IDS = [START_CARD_ID, START_SUPP_CARD_ID];

/** A card of another family, which no row of the start card's session may be booked to. */
export const FOREIGN_CARD_ID = "c5e0aaaa-0000-4000-8000-0000000000f1";

/** A single target row: with the source that is the two rows the rule asks for. */
export const APPLY_ONE_TARGET = ["c5e0cccc-0000-4000-8000-000000000002"];

/** The corrected cell the user typed on an Excluded row. */
export const CORRECTED_DATE = "2026-11-03";

/** Session counts: something to import, and nothing. */
export const SESSION_WITH_ROWS: SessionToSave = { toImportCount: 3 };
export const SESSION_WITH_NOTHING: SessionToSave = { toImportCount: 0 };
