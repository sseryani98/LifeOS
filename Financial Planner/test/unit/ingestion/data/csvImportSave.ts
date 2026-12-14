// Unit-only CSV save fixtures. The shared rows live in
// test/shared/data/ingestion/csv.ts; this file only recombines them.

import type { CsvImportSaveService } from "../../../../srv/modules/ingestion/csvImportSaveService.js";
import {
  CSV_CARD_ID,
  SAVE_ROW_AMAZON,
  SAVE_ROW_CATEGORIZED,
  SAVE_ROW_UNCATEGORIZED,
} from "../../../shared/data/ingestion/csv.js";

type SaveRequest = Parameters<CsvImportSaveService["writeImport"]>[0];

/**
 * Cineplex first, then Amazon twice: the most frequent vendor (Amazon) is not
 * the first one seen, so a first-seen shortcut names the wrong vendor.
 */
export const SAVE_REQUEST_TOP_VENDOR_CONTESTED: SaveRequest = {
  cardInstance_ID: CSV_CARD_ID,
  fileName: "scotia.csv",
  skippedCount: 0,
  rows: [SAVE_ROW_CATEGORIZED, SAVE_ROW_AMAZON, { ...SAVE_ROW_AMAZON }],
};

/** -0.1 and -0.2 sum to -0.30000000000000004 in floating point; only rounding to cents gives -0.3. */
export const SAVE_REQUEST_FLOAT_DRIFT: SaveRequest = {
  cardInstance_ID: CSV_CARD_ID,
  fileName: "scotia.csv",
  skippedCount: 0,
  rows: [
    { ...SAVE_ROW_UNCATEGORIZED, amount: -0.1 },
    { ...SAVE_ROW_UNCATEGORIZED, amount: -0.2 },
  ],
};
