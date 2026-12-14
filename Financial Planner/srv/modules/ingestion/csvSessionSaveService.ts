import type cds from "@sap/cds";

import { BaseService } from "../shared/baseService.js";

import { CsvSessionMapper } from "./csvSessionMapper.js";
import { CsvSessionSaveValidator } from "./csvSessionSaveValidator.js";
import { STAGING } from "./constants.js";
import type { CsvImportSaveService } from "./csvImportSaveService.js";
import type { CsvSessionDataService } from "./csvSessionDataService.js";
import type {
  CsvSaveRow,
  CsvSessionSummary,
  ImportSessionRecord,
} from "./types.js";

/**
 * Ends an import session: books its reviewed rows on save, or drops it on
 * discard. Either way the staged rows and files go, so no review outlives its
 * session and none can be saved twice.
 */
export class CsvSessionSaveService extends BaseService {
  private readonly saveService: CsvImportSaveService;
  private readonly sessionData: CsvSessionDataService;

  /**
   * Creates the session-closing engine.
   * @param sessionData Data access for the staging tables.
   * @param saveService The engine that books transactions and the Import Log.
   */
  constructor(sessionData: CsvSessionDataService, saveService: CsvImportSaveService) {
    super("integration.csv");
    this.sessionData = sessionData;
    this.saveService = saveService;
  }

  /**
   * Before a session PATCH: a saved session is finished and cannot move step.
   * @param req The PATCH.
   */
  async checkSessionEdit(req: cds.Request): Promise<void> {
    await this._readOpenSession(req, String(req.data.ID));
  }

  /**
   * Deletes an open session with its files and rows.
   * @param req The bound action request.
   */
  async deleteSession(req: cds.Request): Promise<void> {
    const session = await this._readOpenSession(req, this._readBoundKey(req));
    if (session) {
      await this.sessionData.deleteSession(session.ID);
    }
  }

  /**
   * Books the cleared New rows and the Import Anyway duplicates with one Import
   * Log, then closes the session. A failure anywhere rolls all of it back.
   * @param req The bound action request.
   * @returns The summary, or undefined when the save is refused.
   */
  async saveSession(req: cds.Request): Promise<CsvSessionSummary | undefined> {
    const session = await this._readOpenSession(req, this._readBoundKey(req));
    if (!session) {
      return undefined;
    }
    if (session.undecidedDuplicateCount > 0) {
      this._raiseRefusal(req, {
        status: 409,
        messageKey: "ingestion.csv.undecidedDuplicates",
        params: [String(session.undecidedDuplicateCount)],
      });
      return undefined;
    }
    const rows = (await this.sessionData.listRowsToImport(session.ID)).map(row =>
      CsvSessionMapper.toSaveRow(row),
    );
    const errors = CsvSessionSaveValidator.validateSessionToSave({ toImportCount: rows.length });
    if (errors.length > 0) {
      this._raiseErrors(req, errors);
      return undefined;
    }
    return this._writeSessionImport(session, rows);
  }

  /**
   * Writes the transactions and the Import Log, then closes the session.
   * @param session The open session, counts included.
   * @param rows The rows the save books.
   * @returns The summary with the vendors created during the review.
   */
  private async _writeSessionImport(
    session: ImportSessionRecord,
    rows: CsvSaveRow[],
  ): Promise<CsvSessionSummary> {
    const fileNames = await this.sessionData.listFileNames(session.ID);
    const summary = await this.saveService.writeImport({
      cardInstance_ID: session.cardInstance_ID,
      fileName: fileNames.join(STAGING.FILE_NAME_SEPARATOR),
      skippedCount: session.pendingSkippedCount,
      rows,
    });
    const newVendorNames = await this._listNewVendorNames(rows, session.createdAt);
    await this.sessionData.closeSession(session.ID, summary.importLogId);
    return { ...summary, newVendorNames };
  }

  /**
   * Names the vendors on the booked rows that were created during the review.
   * @param rows The booked rows.
   * @param since The session's creation, the cut-off for "new".
   * @returns The new vendors' names.
   */
  private async _listNewVendorNames(rows: CsvSaveRow[], since: string): Promise<string[]> {
    const vendorIds = [...new Set(rows.map(row => row.vendor_ID).filter(Boolean))] as string[];
    return vendorIds.length > 0
      ? this.sessionData.listVendorNamesCreatedSince(vendorIds, since)
      : [];
  }

  /**
   * Reads a session, refusing one that is no longer open.
   * @param req The request to refuse.
   * @param sessionId The session.
   * @returns The open session, or undefined when it is missing or refused.
   */
  private async _readOpenSession(
    req: cds.Request,
    sessionId: string,
  ): Promise<ImportSessionRecord | undefined> {
    const session = await this.sessionData.readSession(sessionId);
    if (session && session.state !== STAGING.STATE.OPEN) {
      this._raiseRefusal(req, { status: 409, messageKey: "ingestion.csv.sessionNotOpen" });
      return undefined;
    }
    return session;
  }
}
