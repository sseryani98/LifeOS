import { ENTITIES, STAGING } from "./constants.js";
import type { StagingRowPatch, StagingRowRecord } from "./types.js";

/** Data access for staged rows: reads with their session's state, and row writes. */
export class CsvStagingRowDataService {
  /**
   * Reads one staged row with its session's state and card.
   * @param rowId The row.
   * @returns The row, or undefined when it does not exist.
   */
  async readRow(rowId: string): Promise<StagingRowRecord | undefined> {
    return (await SELECT.one
      .from(ENTITIES.IMPORT_STAGING_ROW)
      .columns(...CsvStagingRowDataService.ROW_COLUMNS)
      .where({ ID: rowId })) as StagingRowRecord | undefined;
  }

  /**
   * Reads several staged rows with their session's state and card.
   * @param rowIds The rows.
   * @returns The rows that exist.
   */
  async listRows(rowIds: readonly string[]): Promise<StagingRowRecord[]> {
    return (await SELECT.from(ENTITIES.IMPORT_STAGING_ROW)
      .columns(...CsvStagingRowDataService.ROW_COLUMNS)
      .where({ ID: { in: [...rowIds] } })) as StagingRowRecord[];
  }

  /**
   * Lists a session's uncleared New rows with a description, the rows a Clear
   * or a Clear All Matching reaches.
   * @param sessionId The session.
   * @param rawDescription The exact description.
   * @returns The rows.
   */
  async listOpenNewRows(sessionId: string, rawDescription: string | null): Promise<StagingRowRecord[]> {
    return (await SELECT.from(ENTITIES.IMPORT_STAGING_ROW).where({
      session_ID: sessionId,
      rawDescription,
      bucket: STAGING.BUCKET.NEW,
      isCleared: false,
    })) as StagingRowRecord[];
  }

  /**
   * Clears a session's uncleared New rows of a description that carry any of
   * the three categorization values.
   * @param sessionId The session.
   * @param rawDescription The exact description.
   */
  async clearValuedRows(sessionId: string, rawDescription: string | null): Promise<void> {
    await UPDATE(ENTITIES.IMPORT_STAGING_ROW)
      .set({ isCleared: true })
      .where`session_ID = ${sessionId} and rawDescription = ${rawDescription}
        and bucket = ${STAGING.BUCKET.NEW} and isCleared = false
        and (vendor_ID is not null or purchaseType_ID is not null or earningCategory_ID is not null)`;
  }

  /**
   * Lists the rows a Clear filled.
   * @param sourceRowId The row whose Clear filled them.
   * @returns The filled rows.
   */
  async listFilledRows(sourceRowId: string): Promise<StagingRowRecord[]> {
    return (await SELECT.from(ENTITIES.IMPORT_STAGING_ROW).where({
      filledBy_ID: sourceRowId,
    })) as StagingRowRecord[];
  }

  /**
   * Reads the stored text of the file a row came from.
   * @param fileId The file.
   * @returns The file's content, or undefined when the file is gone.
   */
  async readFileContent(fileId: string | null): Promise<{ fileContent: string } | undefined> {
    return (await SELECT.one
      .from(ENTITIES.IMPORT_SESSION_FILE)
      .columns("fileContent")
      .where({ ID: fileId })) as { fileContent: string } | undefined;
  }

  /**
   * Writes one patch onto several rows.
   * @param rowIds The rows.
   * @param patch The elements to write.
   */
  async updateRows(rowIds: readonly string[], patch: StagingRowPatch): Promise<void> {
    await UPDATE(ENTITIES.IMPORT_STAGING_ROW)
      .set(patch)
      .where({ ID: { in: [...rowIds] } });
  }

  /** A row's own elements plus its session's state and card. */
  private static readonly ROW_COLUMNS = [
    "*",
    "session.state as sessionState",
    "session.cardInstance_ID as sessionCard_ID",
  ];
}
