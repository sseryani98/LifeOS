import type { CsvValidationError } from "./types.js";

/** Input checks of the save: there must be something to book. */
export class CsvSessionSaveValidator {
  /**
   * Refuses a save with nothing cleared and nothing imported anyway: it would
   * write an empty Import Log and close the review for nothing.
   * @param session The session's counts.
   * @param session.toImportCount Cleared New rows plus Import Anyway duplicates.
   * @returns Validation errors, empty when there is a row to book.
   */
  static validateSessionToSave(session: {
    toImportCount?: number | null;
  }): CsvValidationError[] {
    return session.toImportCount
      ? []
      : [{ field: "toImportCount", messageKey: "csv.noRowsToSave" }];
  }
}
