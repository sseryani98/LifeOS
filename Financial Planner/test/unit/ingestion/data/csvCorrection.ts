// Corrected-row re-decode requests: an Excluded row's file line sent back with
// the user's correction for the cell that failed to parse.

import {
  CSV_CARD_ID,
  SCOTIA_CSV,
  TD_NO_AMOUNT_CSV,
} from "../../../shared/data/ingestion/csv.js";

/** TD format, a refund whose credit cell is unreadable — the credit column failed. */
export const TD_BAD_CREDIT_CSV = ["09/02/2025,REFUND ROW,,N/A,5109.12"].join("\n");

/** TD_NO_AMOUNT_CSV's only row given an amount — an empty credit cell makes it a debit. */
export const SPLIT_DEBIT_CORRECTION = {
  cardInstance_ID: CSV_CARD_ID,
  fileContent: TD_NO_AMOUNT_CSV,
  rowNumber: 1,
  correctedValue: "42.00",
};

/** TD_BAD_CREDIT_CSV's only row given an amount — a filled credit cell makes it a credit. */
export const SPLIT_CREDIT_CORRECTION = {
  cardInstance_ID: CSV_CARD_ID,
  fileContent: TD_BAD_CREDIT_CSV,
  rowNumber: 1,
  correctedValue: "17.25",
};

/** A Scotia row that parses already; the correction would be a different date. */
export const CLEAN_ROW_CORRECTION = {
  cardInstance_ID: CSV_CARD_ID,
  fileContent: SCOTIA_CSV,
  rowNumber: 2,
  correctedValue: "1999-01-01",
};

/** A row number past the end of SCOTIA_CSV. */
export const PAST_END_CORRECTION = { ...CLEAN_ROW_CORRECTION, rowNumber: 9 };
