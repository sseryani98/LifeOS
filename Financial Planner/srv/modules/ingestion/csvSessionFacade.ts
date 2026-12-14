import cds from "@sap/cds";

import { BaseFacade } from "../shared/baseFacade.js";

import type { CsvSessionSaveService } from "./csvSessionSaveService.js";
import type { CsvSessionStartService } from "./csvSessionStartService.js";
import type { CsvSessionSummary, ImportSessionRecord } from "./types.js";

/** Facade wiring for an import session's lifecycle: start, step changes, discard and save. */
export class CsvSessionFacade extends BaseFacade {
  private readonly saveService: CsvSessionSaveService;
  private readonly startService: CsvSessionStartService;

  /**
   * Creates the facade bound to a CDS service and the session engines.
   * @param srv CDS application service to register handlers on.
   * @param startService Engine that opens a session from the uploaded files.
   * @param saveService Engine that saves or discards a session.
   */
  constructor(
    srv: cds.ApplicationService,
    startService: CsvSessionStartService,
    saveService: CsvSessionSaveService,
  ) {
    super(srv, "integration.csv");
    this.startService = startService;
    this.saveService = saveService;
  }

  /** Registers the session handlers. */
  registerHandlers(): void {
    this.srv.on(
      "startCsvImport",
      this.wrapHandler(
        this._handleStartCsvImport,
        "action-startCsvImport",
        "ImportSessions",
        "ingestion.csv.parseFailed",
      ),
    );
    this.srv.before(
      "UPDATE",
      "ImportSessions",
      this.wrapHandler(
        this._handleUpdateImportSession,
        "before-UPDATE",
        "ImportSessions",
        "ingestion.csv.reviewFailed",
      ),
    );
    this.srv.on(
      "discard",
      "ImportSessions",
      this.wrapHandler(
        this._handleDiscardImportSession,
        "action-discard",
        "ImportSessions",
        "ingestion.csv.reviewFailed",
      ),
    );
    this.srv.on(
      "save",
      "ImportSessions",
      this.wrapHandler(
        this._handleSaveImportSession,
        "action-save",
        "ImportSessions",
        "ingestion.csv.saveFailed",
      ),
    );
  }

  /**
   * Opens a session from the uploaded files.
   * @param req Request carrying cardInstance_ID and files.
   * @returns The new session, or undefined when refused.
   */
  private _handleStartCsvImport = (
    req: cds.Request,
  ): Promise<ImportSessionRecord | undefined> => this.startService.startImport(req);

  /**
   * Refuses a step change on a session that is no longer open.
   * @param req The PATCH.
   * @returns Resolves once checked.
   */
  private _handleUpdateImportSession = (req: cds.Request): Promise<void> =>
    this.saveService.checkSessionEdit(req);

  /**
   * Deletes an open session with its files and rows.
   * @param req The bound action request.
   * @returns Resolves once deleted.
   */
  private _handleDiscardImportSession = (req: cds.Request): Promise<void> =>
    this.saveService.deleteSession(req);

  /**
   * Books the session's reviewed rows and closes it.
   * @param req The bound action request.
   * @returns The summary, or undefined when refused.
   */
  private _handleSaveImportSession = (
    req: cds.Request,
  ): Promise<CsvSessionSummary | undefined> => this.saveService.saveSession(req);
}
