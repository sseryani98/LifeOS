import type { CsvStartRequest, CsvValidationError } from "./types.js";

/** Input checks of startCsvImport: a session needs its card and at least one parsed row. */
export class CsvSessionStartValidator {
  /**
   * Validates the start request, reporting a missing card and a missing file together.
   * @param request The card and files Step 1 sends.
   * @returns Validation errors, empty when the request is valid.
   */
  static validateStartRequest(request: CsvStartRequest): CsvValidationError[] {
    const errors: CsvValidationError[] = [];
    if (!request.cardInstance_ID?.trim()) {
      errors.push({ field: "cardInstance_ID", messageKey: "csv.cardRequired" });
    }
    if (!request.files?.length) {
      errors.push({ field: "files", messageKey: "csv.fileRequired" });
    }
    return errors;
  }

  /**
   * Refuses an upload whose files together parse to no row, counted across the
   * whole upload so an empty file beside a real export still opens a session.
   * @param parsedRowCount New, duplicate and excluded rows across every file.
   * @returns Validation errors, empty when at least one row parsed.
   */
  static validateParsedRowCount(parsedRowCount: number): CsvValidationError[] {
    return parsedRowCount > 0 ? [] : [{ field: "files", messageKey: "csv.fileRequired" }];
  }
}
