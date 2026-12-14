import cds from "@sap/cds";

import { BaseFacade } from "../shared/baseFacade.js";

import { STAGING } from "./constants.js";
import type { CsvSessionClearService } from "./csvSessionClearService.js";
import type { CsvSessionReviewService } from "./csvSessionReviewService.js";

/** Facade wiring for the staged rows: the PATCH, the row actions and Apply to Selected. */
export class CsvStagingRowFacade extends BaseFacade {
  private readonly clearService: CsvSessionClearService;
  private readonly reviewService: CsvSessionReviewService;

  /**
   * Creates the facade bound to a CDS service and the row engines.
   * @param srv CDS application service to register handlers on.
   * @param reviewService Engine for the PATCH, the duplicate decisions and Move to New.
   * @param clearService Engine for Clear, Undo Clear, Clear All Matching and Apply.
   */
  constructor(
    srv: cds.ApplicationService,
    reviewService: CsvSessionReviewService,
    clearService: CsvSessionClearService,
  ) {
    super(srv, "integration.csv");
    this.reviewService = reviewService;
    this.clearService = clearService;
  }

  /** Registers the row handlers. */
  registerHandlers(): void {
    this.srv.before("UPDATE", "ImportStagingRows", this._wrapRowHandler(this._handleUpdateImportStagingRow, "before-UPDATE"));
    this.srv.on("clear", "ImportStagingRows", this._wrapRowHandler(this._handleClearImportStagingRow, "action-clear"));
    this.srv.on("undoClear", "ImportStagingRows", this._wrapRowHandler(this._handleUndoClearImportStagingRow, "action-undoClear"));
    this.srv.on("clearMatching", "ImportStagingRows", this._wrapRowHandler(this._handleClearMatchingImportStagingRows, "action-clearMatching"));
    this.srv.on("skip", "ImportStagingRows", this._wrapRowHandler(this._handleSkipImportStagingRow, "action-skip"));
    this.srv.on("importAnyway", "ImportStagingRows", this._wrapRowHandler(this._handleImportAnywayImportStagingRow, "action-importAnyway"));
    this.srv.on("moveToNew", "ImportStagingRows", this._wrapRowHandler(this._handleMoveToNewImportStagingRow, "action-moveToNew"));
    this.srv.on("applyCsvCategorization", this._wrapRowHandler(this._handleApplyCsvCategorization, "action-applyCsvCategorization"));
  }

  /**
   * Wraps a row handler with the review's failure key.
   * @param handler The handler.
   * @param event The event name for the log.
   * @returns The wrapped handler.
   */
  private _wrapRowHandler(
    handler: (req: cds.Request) => Promise<void>,
    event: string,
  ): (req: cds.Request) => Promise<unknown> {
    return this.wrapHandler(handler, event, "ImportStagingRows", "ingestion.csv.reviewFailed");
  }

  /**
   * Refuses what the row does not allow and re-evaluates an edited row.
   * @param req The PATCH.
   * @returns Resolves once checked.
   */
  private _handleUpdateImportStagingRow = (req: cds.Request): Promise<void> =>
    this.reviewService.applyRowEdit(req);

  /**
   * Clears the row and fills its same-description siblings.
   * @param req The bound action request.
   * @returns Resolves once cleared.
   */
  private _handleClearImportStagingRow = (req: cds.Request): Promise<void> =>
    this.clearService.clearRow(req);

  /**
   * Reopens the row and reverts what its Clear filled.
   * @param req The bound action request.
   * @returns Resolves once reverted.
   */
  private _handleUndoClearImportStagingRow = (req: cds.Request): Promise<void> =>
    this.clearService.restoreClearedRow(req);

  /**
   * Clears every valued row of the row's description.
   * @param req The bound action request.
   * @returns Resolves once cleared.
   */
  private _handleClearMatchingImportStagingRows = (req: cds.Request): Promise<void> =>
    this.clearService.clearMatchingRows(req);

  /**
   * Decides the duplicate is skipped.
   * @param req The bound action request.
   * @returns Resolves once recorded.
   */
  private _handleSkipImportStagingRow = (req: cds.Request): Promise<void> =>
    this.reviewService.setDuplicateDecision(req, STAGING.DECISION.SKIP);

  /**
   * Decides the duplicate is imported anyway.
   * @param req The bound action request.
   * @returns Resolves once recorded.
   */
  private _handleImportAnywayImportStagingRow = (req: cds.Request): Promise<void> =>
    this.reviewService.setDuplicateDecision(req, STAGING.DECISION.IMPORT);

  /**
   * Moves a duplicate or a corrected excluded row to New.
   * @param req The bound action request.
   * @returns Resolves once moved.
   */
  private _handleMoveToNewImportStagingRow = (req: cds.Request): Promise<void> =>
    this.reviewService.moveRowToNew(req);

  /**
   * Copies one row's categorization onto the selected rows.
   * @param req Request carrying sourceRow_ID and targetRow_IDs.
   * @returns Resolves once applied.
   */
  private _handleApplyCsvCategorization = (req: cds.Request): Promise<void> =>
    this.clearService.applyCategorization(req);
}
