import { CsvSessionStartValidator } from "../../../../srv/modules/ingestion/csvSessionStartValidator.js";

import {
  START_REQUEST,
  START_REQUEST_BLANK_CARD,
  START_REQUEST_EMPTY,
  START_REQUEST_NO_FILES,
  START_REQUEST_TWO_FILES,
} from "../data/csvSessionValidators.js";

describe("CsvSessionStartValidator", () => {
  /** A card and a file are all Step 1 needs; a false refusal here blocks every import. */
  it("accepts a card with one file", () => {
    expect(CsvSessionStartValidator.validateStartRequest(START_REQUEST)).toEqual([]);
  });

  /** Several files for one card open one session, so more than one file is never an error. */
  it("accepts a card with several files", () => {
    expect(CsvSessionStartValidator.validateStartRequest(START_REQUEST_TWO_FILES)).toEqual([]);
  });

  /** A session belongs to a card; without one there is no format config and no dedup scope. */
  it("refuses a blank card with csv.cardRequired", () => {
    expect(CsvSessionStartValidator.validateStartRequest(START_REQUEST_BLANK_CARD)).toEqual([
      { field: "cardInstance_ID", messageKey: "csv.cardRequired" },
    ]);
  });

  /** An absent file list would open a session with nothing to review. */
  it("refuses a missing file list with csv.fileRequired", () => {
    expect(CsvSessionStartValidator.validateStartRequest(START_REQUEST_NO_FILES)).toEqual([
      { field: "files", messageKey: "csv.fileRequired" },
    ]);
  });

  /** Both gaps come back in one round trip, so Step 1 shows them together rather than one per click. */
  it("reports a missing card and an empty file list together", () => {
    const errors = CsvSessionStartValidator.validateStartRequest(START_REQUEST_EMPTY);

    expect(errors).toHaveLength(2);
    expect(errors).toContainEqual({ field: "cardInstance_ID", messageKey: "csv.cardRequired" });
    expect(errors).toContainEqual({ field: "files", messageKey: "csv.fileRequired" });
  });

  describe("validateParsedRowCount", () => {
    /** One parsed row, even an Excluded one, is something to review, so it must open a session. */
    it("accepts files that parse to one row", () => {
      expect(CsvSessionStartValidator.validateParsedRowCount(1)).toEqual([]);
    });

    /** Files that parse to nothing open an empty session that blocks the card until discarded, so they read as no file at all. */
    it("refuses files that parse to no row with csv.fileRequired", () => {
      expect(CsvSessionStartValidator.validateParsedRowCount(0)).toEqual([
        { field: "files", messageKey: "csv.fileRequired" },
      ]);
    });
  });
});
