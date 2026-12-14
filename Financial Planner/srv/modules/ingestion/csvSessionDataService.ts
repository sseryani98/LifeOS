import { ENTITIES, STAGING } from "./constants.js";
import type {
  ImportSessionRecord,
  StagingRowPatch,
  StagingRowRecord,
} from "./types.js";

/**
 * Data access for an import session as a whole: its creation, its counts, the
 * rows its save books, and its removal.
 */
export class CsvSessionDataService {
  /**
   * Finds the card's open session, the one a second start must not shadow.
   * @param cardInstanceId The card.
   * @returns The open session's id, or undefined when none is open.
   */
  async findOpenSession(cardInstanceId: string): Promise<{ ID: string } | undefined> {
    return (await SELECT.one
      .from(ENTITIES.IMPORT_SESSION)
      .columns("ID")
      .where({ cardInstance_ID: cardInstanceId, state: STAGING.STATE.OPEN })) as
      | { ID: string }
      | undefined;
  }

  /**
   * Writes a new session with its files and rows.
   * @param session The session insert.
   * @param files The file inserts.
   * @param rows The row inserts.
   */
  async insertSession(
    session: StagingRowPatch,
    files: StagingRowPatch[],
    rows: StagingRowPatch[],
  ): Promise<void> {
    await INSERT.into(ENTITIES.IMPORT_SESSION).entries(session);
    await INSERT.into(ENTITIES.IMPORT_SESSION_FILE).entries(files);
    await INSERT.into(ENTITIES.IMPORT_STAGING_ROW).entries(rows);
  }

  /**
   * Reads a session through the served view, so the counts come with it.
   * @param sessionId The session.
   * @returns The session, or undefined when it does not exist.
   */
  async readSession(sessionId: string): Promise<ImportSessionRecord | undefined> {
    return (await SELECT.one
      .from(ENTITIES.IMPORT_SESSION_VIEW)
      .where({ ID: sessionId })) as ImportSessionRecord | undefined;
  }

  /**
   * Lists the session's file names in upload order.
   * @param sessionId The session.
   * @returns The file names, first upload first.
   */
  async listFileNames(sessionId: string): Promise<string[]> {
    const files = (await SELECT.from(ENTITIES.IMPORT_SESSION_FILE)
      .columns("fileName")
      .where({ session_ID: sessionId })
      .orderBy("createdAt asc")) as { fileName: string }[];
    return files.map(file => file.fileName);
  }

  /**
   * Lists the rows a save books: cleared New rows and Import Anyway duplicates.
   * @param sessionId The session.
   * @returns The rows to book.
   */
  async listRowsToImport(sessionId: string): Promise<StagingRowRecord[]> {
    return (await SELECT.from(ENTITIES.IMPORT_STAGING_ROW).where`session_ID = ${sessionId}
      and ((bucket = ${STAGING.BUCKET.NEW} and isCleared = true)
        or (bucket = ${STAGING.BUCKET.DUPLICATE} and duplicateDecision = ${STAGING.DECISION.IMPORT}))`) as StagingRowRecord[];
  }

  /**
   * Lists the names of vendors created since a moment.
   * @param vendorIds The vendors to consider.
   * @param since The cut-off, inclusive.
   * @returns The names, alphabetical.
   */
  async listVendorNamesCreatedSince(vendorIds: string[], since: string): Promise<string[]> {
    const vendors = (await SELECT.from(ENTITIES.VENDOR)
      .columns("name")
      .where({ ID: { in: vendorIds }, createdAt: { ">=": since } })
      .orderBy("name asc")) as { name: string }[];
    return vendors.map(vendor => vendor.name);
  }

  /**
   * Marks a session saved against its Import Log and removes its files and rows.
   * @param sessionId The session.
   * @param importLogId The Import Log the save wrote.
   */
  async closeSession(sessionId: string, importLogId: string): Promise<void> {
    await this._deleteSessionContent(sessionId);
    await UPDATE(ENTITIES.IMPORT_SESSION)
      .set({ state: STAGING.STATE.SAVED, importLog_ID: importLogId })
      .where({ ID: sessionId });
  }

  /**
   * Deletes a session with its files and rows.
   * @param sessionId The session.
   */
  async deleteSession(sessionId: string): Promise<void> {
    await this._deleteSessionContent(sessionId);
    await DELETE.from(ENTITIES.IMPORT_SESSION).where({ ID: sessionId });
  }

  /**
   * Deletes a session's rows and files.
   * @param sessionId The session.
   */
  private async _deleteSessionContent(sessionId: string): Promise<void> {
    await DELETE.from(ENTITIES.IMPORT_STAGING_ROW).where({ session_ID: sessionId });
    await DELETE.from(ENTITIES.IMPORT_SESSION_FILE).where({ session_ID: sessionId });
  }
}
