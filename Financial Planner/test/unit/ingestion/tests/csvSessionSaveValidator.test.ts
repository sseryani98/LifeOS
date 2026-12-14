import { CsvSessionSaveValidator } from "../../../../srv/modules/ingestion/csvSessionSaveValidator.js";

import { SESSION_WITH_NOTHING, SESSION_WITH_ROWS } from "../data/csvSessionValidators.js";

describe("CsvSessionSaveValidator", () => {
  /** A session with rows to import must pass, or no import could ever be saved. */
  it("accepts a session with rows to import", () => {
    expect(CsvSessionSaveValidator.validateSessionToSave(SESSION_WITH_ROWS)).toEqual([]);
  });

  /** Saving nothing would write an empty Import Log and close the session for no transaction. */
  it("refuses a session with nothing to import with csv.noRowsToSave", () => {
    expect(CsvSessionSaveValidator.validateSessionToSave(SESSION_WITH_NOTHING)).toEqual([
      expect.objectContaining({ messageKey: "csv.noRowsToSave" }),
    ]);
  });
});
