import type { CategorizationResult } from "../categorization/types.js";

import { STAGING } from "./constants.js";
import type {
  CategoryValues,
  CsvClassifiedRow,
  CsvExcludedRow,
  CsvSaveRow,
  CsvStartRequest,
  DedupResult,
  ParsedCsvFields,
  ParsedUpload,
  StagingRowPatch,
  StagingRowRecord,
  UserSetFlags,
} from "./types.js";

/**
 * Translation between the staging tables and the shapes the import engines
 * speak: parsed rows into staged rows, a dedup and categorization verdict into
 * a row patch, and a staged row into the save's row.
 */
export class CsvSessionMapper {
  /**
   * Maps the startCsvImport body to a typed request.
   * @param data The action's req.data.
   * @returns The start request.
   */
  static toStartRequest(data: Record<string, unknown>): CsvStartRequest {
    return {
      cardInstance_ID: data.cardInstance_ID as string | null,
      files: data.files as CsvStartRequest["files"],
    };
  }

  /**
   * Maps a parsed file to its staged file row.
   * @param id The file's id.
   * @param sessionId The session the file belongs to.
   * @param upload The parsed upload.
   * @param createdAt The upload-order stamp the Import Log joins file names by.
   * @returns The file insert.
   */
  static toFileInsert(
    id: string,
    sessionId: string,
    upload: ParsedUpload,
    createdAt: string,
  ): StagingRowPatch {
    const { result } = upload;
    return {
      ID: id,
      session_ID: sessionId,
      fileName: upload.fileName,
      fileContent: upload.fileContent,
      formatConfigName: result.configName,
      parsedRowCount: CsvSessionMapper.toParsedRowCount([upload]),
      skippedCount: result.skippedCount,
      createdAt,
    };
  }

  /**
   * Counts the rows the uploads parsed to: New, duplicate and Excluded alike,
   * since each one is something the review shows.
   * @param uploads The parsed uploads.
   * @returns The row count across every upload.
   */
  static toParsedRowCount(uploads: readonly ParsedUpload[]): number {
    return uploads.reduce(
      (count, { result }) =>
        count + result.newRows.length + result.potentialDuplicates.length + result.excludedRows.length,
      0,
    );
  }

  /**
   * Maps a parsed New or duplicate row to a staged row whose values equal the
   * suggestion and whose flags are all unset.
   * @param id The row's id.
   * @param fileRef The session and file the row belongs to.
   * @param fileRef.session_ID The session.
   * @param fileRef.file_ID The file.
   * @param row The classified row.
   * @returns The row insert.
   */
  static toClassifiedRowInsert(
    id: string,
    fileRef: { session_ID: string; file_ID: string },
    row: CsvClassifiedRow,
  ): StagingRowPatch {
    const isDuplicate = row.dedupOutcome === "potential_duplicate";
    return {
      ID: id,
      ...fileRef,
      sourceRowNumber: row.rowNumber,
      bucket: isDuplicate ? STAGING.BUCKET.DUPLICATE : STAGING.BUCKET.NEW,
      postedAt: row.postedAt,
      amount: row.amount,
      rawDescription: row.rawDescription,
      cardInstance_ID: row.cardInstance_ID,
      vendor_ID: row.suggestedVendor_ID,
      purchaseType_ID: row.suggestedPurchaseType_ID,
      earningCategory_ID: row.suggestedEarningCategory_ID,
      suggestedVendor_ID: row.suggestedVendor_ID,
      suggestedPurchaseType_ID: row.suggestedPurchaseType_ID,
      suggestedEarningCategory_ID: row.suggestedEarningCategory_ID,
      suggestionConfidence: row.suggestionConfidence,
      matchedTransaction_ID: row.matchedTransactionId,
      duplicateDecision: isDuplicate ? STAGING.DECISION.UNDECIDED : null,
    };
  }

  /**
   * Maps a row that failed to parse to an Excluded staged row; its correction
   * starts as the value that failed.
   * @param id The row's id.
   * @param fileRef The session and file the row belongs to.
   * @param fileRef.session_ID The session.
   * @param fileRef.file_ID The file.
   * @param row The excluded row.
   * @returns The row insert.
   */
  static toExcludedRowInsert(
    id: string,
    fileRef: { session_ID: string; file_ID: string },
    row: CsvExcludedRow,
  ): StagingRowPatch {
    return {
      ID: id,
      ...fileRef,
      sourceRowNumber: row.rowNumber,
      bucket: STAGING.BUCKET.EXCLUDED,
      errorField: row.errorField,
      errorMessageKey: row.errorMessageKey,
      errorValue: row.errorValue,
      correctedValue: row.errorValue,
      rawLine: row.rawCells.join(STAGING.CELL_SEPARATOR),
    };
  }

  /**
   * Maps a dedup verdict and a suggestion to the re-evaluation patch: the
   * bucket, the suggestion, and each value whose flag is unset.
   * @param dedup The dedup verdict.
   * @param suggestion The categorization suggestion.
   * @param flags The row's user-set flags after the edit.
   * @returns The patch.
   */
  static toEvaluationPatch(
    dedup: DedupResult,
    suggestion: CategorizationResult,
    flags: UserSetFlags,
  ): StagingRowPatch {
    const isDuplicate = dedup.outcome === "potential_duplicate";
    return {
      bucket: isDuplicate ? STAGING.BUCKET.DUPLICATE : STAGING.BUCKET.NEW,
      matchedTransaction_ID: isDuplicate ? dedup.matchedTransactionId : null,
      duplicateDecision: isDuplicate ? STAGING.DECISION.UNDECIDED : null,
      suggestedVendor_ID: suggestion.vendor_ID,
      suggestedPurchaseType_ID: suggestion.purchaseType_ID,
      suggestedEarningCategory_ID: suggestion.earningCategory_ID,
      suggestionConfidence: suggestion.confidence,
      ...(flags.vendorUserSet ? {} : { vendor_ID: suggestion.vendor_ID }),
      ...(flags.purchaseTypeUserSet ? {} : { purchaseType_ID: suggestion.purchaseType_ID }),
      ...(flags.earningCategoryUserSet ? {} : { earningCategory_ID: suggestion.earningCategory_ID }),
    };
  }

  /**
   * Maps a stored row merged with a PATCH to the fields re-evaluation judges.
   * @param row The stored row with the PATCH applied over it.
   * @returns The evaluated fields, the amount as a number.
   */
  static toEvaluatedFields(row: StagingRowRecord): ParsedCsvFields {
    return {
      postedAt: row.postedAt as string,
      amount: Number(row.amount),
      rawDescription: row.rawDescription as string,
      cardInstance_ID: row.cardInstance_ID,
    };
  }

  /**
   * Maps a source row's values onto a row its Clear fills, keeping the filled
   * row's own flags so Undo can hand them back.
   * @param source The cleared row.
   * @param target The row being filled.
   * @returns The fill patch.
   */
  static toFillPatch(source: CategoryValues & { ID: string }, target: UserSetFlags): StagingRowPatch {
    return {
      ...CsvSessionMapper.toCategoryValues(source),
      ...CsvSessionMapper.toAllFlagsSet(),
      filledBy_ID: source.ID,
      priorVendorUserSet: target.vendorUserSet,
      priorPurchaseTypeUserSet: target.purchaseTypeUserSet,
      priorEarningCategoryUserSet: target.earningCategoryUserSet,
    };
  }

  /**
   * Maps a filled row Undo reverts: values emptied, prior flags handed back.
   * @param target The filled row.
   * @returns The revert patch.
   */
  static toRevertPatch(target: StagingRowRecord): StagingRowPatch {
    return {
      vendor_ID: null,
      purchaseType_ID: null,
      earningCategory_ID: null,
      vendorUserSet: Boolean(target.priorVendorUserSet),
      purchaseTypeUserSet: Boolean(target.priorPurchaseTypeUserSet),
      earningCategoryUserSet: Boolean(target.priorEarningCategoryUserSet),
      ...CsvSessionMapper.toFillRelease(),
    };
  }

  /**
   * The patch that drops a row's record of the fill, for every row Undo reaches.
   * @returns The release patch.
   */
  static toFillRelease(): StagingRowPatch {
    return {
      filledBy_ID: null,
      priorVendorUserSet: null,
      priorPurchaseTypeUserSet: null,
      priorEarningCategoryUserSet: null,
    };
  }

  /**
   * Reads a row's three categorization values.
   * @param row Any row shape carrying them.
   * @returns The three values.
   */
  static toCategoryValues(row: CategoryValues): CategoryValues {
    return {
      vendor_ID: row.vendor_ID,
      purchaseType_ID: row.purchaseType_ID,
      earningCategory_ID: row.earningCategory_ID,
    };
  }

  /**
   * The three user-set flags, all set: a value the user applied or confirmed.
   * @returns The flags.
   */
  static toAllFlagsSet(): UserSetFlags {
    return { vendorUserSet: true, purchaseTypeUserSet: true, earningCategoryUserSet: true };
  }

  /**
   * Maps a stored row the save books to the row writeImport persists.
   * @param row The staged row.
   * @returns The save row, the amount as a number.
   */
  static toSaveRow(row: StagingRowRecord): CsvSaveRow {
    return { ...CsvSessionMapper.toEvaluatedFields(row), ...CsvSessionMapper.toCategoryValues(row) };
  }

  /**
   * Maps a decoded corrected line onto the row it fills.
   * @param fields The decoded fields.
   * @returns The patch writing the four parsed values.
   */
  static toDecodedPatch(fields: ParsedCsvFields): StagingRowPatch {
    return {
      postedAt: fields.postedAt,
      amount: fields.amount,
      rawDescription: fields.rawDescription,
      cardInstance_ID: fields.cardInstance_ID,
      isCleared: false,
    };
  }
}
