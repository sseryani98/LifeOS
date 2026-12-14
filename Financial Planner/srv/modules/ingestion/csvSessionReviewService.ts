import type cds from "@sap/cds";

import { CsvRowActionService } from "./csvRowActionService.js";
import { CsvSessionMapper } from "./csvSessionMapper.js";
import { CsvSessionReviewValidator } from "./csvSessionReviewValidator.js";
import { STAGING } from "./constants.js";
import type { CsvImportDataService } from "./csvImportDataService.js";
import type { CsvImportService } from "./csvImportService.js";
import type { CsvRowEvaluationService } from "./csvRowEvaluationService.js";
import type { CsvStagingRowDataService } from "./csvStagingRowDataService.js";
import type { StagingRowRecord } from "./types.js";

/**
 * The review of single staged rows: what a PATCH may write and what it
 * re-evaluates, the duplicate decisions, and Move to New.
 */
export class CsvSessionReviewService extends CsvRowActionService {
  private readonly evaluationService: CsvRowEvaluationService;
  private readonly importData: CsvImportDataService;
  private readonly importService: CsvImportService;

  /**
   * Creates the review engine.
   * @param rowData Data access for staged rows.
   * @param evaluationService Re-runs dedup and categorization for an edited row.
   * @param importService The parse engine that re-reads an excluded row's line.
   * @param importData Data access for the session card's attribution cards.
   */
  constructor(
    rowData: CsvStagingRowDataService,
    evaluationService: CsvRowEvaluationService,
    importService: CsvImportService,
    importData: CsvImportDataService,
  ) {
    super(rowData);
    this.evaluationService = evaluationService;
    this.importService = importService;
    this.importData = importData;
  }

  /**
   * Before a row PATCH: refuses what the row's state does not allow, flags the
   * categorization values written, and re-evaluates a changed parsed value.
   * @param req The PATCH; its data gains the flags and the re-evaluation.
   */
  async applyRowEdit(req: cds.Request): Promise<void> {
    const row = await this.rowData.readRow(String(req.data.ID));
    if (!row) {
      return;
    }
    const edited = this._listEditedKeys(req.data as Record<string, unknown>, row);
    if (!this._isEditable(row, edited)) {
      this._raiseRefusal(req, { status: 409, messageKey: "ingestion.csv.rowNotEditable" });
      return;
    }
    const attributionCards = await this.importData.getAttributionCards(row.sessionCard_ID);
    const errors = [
      ...CsvSessionReviewValidator.validateRowPatch(req.data),
      ...CsvSessionReviewValidator.validateRowCard(
        req.data,
        attributionCards.map(card => card.ID),
      ),
    ];
    if (errors.length > 0) {
      this._raiseErrors(req, errors);
      return;
    }
    for (const key of edited.filter(name => name in STAGING.USER_SET_FLAGS)) {
      req.data[STAGING.USER_SET_FLAGS[key]] = true;
    }
    if (edited.some(key => STAGING.REEVALUATE.includes(key))) {
      const merged = { ...row, ...req.data } as StagingRowRecord;
      Object.assign(
        req.data,
        await this.evaluationService.evaluateRow(CsvSessionMapper.toEvaluatedFields(merged), merged),
      );
    }
  }

  /**
   * Records a duplicate's decision; pressing the other one changes it.
   * @param req The bound action request.
   * @param decision The decision to record.
   */
  async setDuplicateDecision(req: cds.Request, decision: string): Promise<void> {
    const row = await this._readActionRow(req);
    if (!this._isInBucket(row, STAGING.BUCKET.DUPLICATE)) {
      this._rejectAction(req);
      return;
    }
    await this.rowData.updateRows([row.ID], { duplicateDecision: decision });
  }

  /**
   * Moves a duplicate to New undecided, or re-reads an excluded row's line with
   * its correction and lets re-evaluation place it.
   * @param req The bound action request.
   */
  async moveRowToNew(req: cds.Request): Promise<void> {
    const row = await this._readActionRow(req);
    if (this._isInBucket(row, STAGING.BUCKET.DUPLICATE)) {
      await this.rowData.updateRows([row.ID], {
        bucket: STAGING.BUCKET.NEW,
        duplicateDecision: STAGING.DECISION.UNDECIDED,
        isCleared: false,
      });
      return;
    }
    if (!this._isInBucket(row, STAGING.BUCKET.EXCLUDED)) {
      this._rejectAction(req);
      return;
    }
    await this._correctExcludedRow(req, row);
  }

  /**
   * Re-reads an excluded row's line with the correction in the failed cell.
   * @param req The bound action request, refused when the line still fails.
   * @param row The excluded row.
   */
  private async _correctExcludedRow(req: cds.Request, row: StagingRowRecord): Promise<void> {
    const errors = CsvSessionReviewValidator.validateCorrection(row.correctedValue);
    if (errors.length > 0) {
      this._raiseErrors(req, errors);
      return;
    }
    const file = await this.rowData.readFileContent(row.file_ID);
    const decoded = await this.importService.decodeCorrectedRow({
      cardInstance_ID: row.sessionCard_ID,
      fileContent: file?.fileContent,
      rowNumber: row.sourceRowNumber,
      correctedValue: row.correctedValue,
    });
    if (!decoded) {
      this._rejectAction(req);
      return;
    }
    if (!decoded.ok) {
      this._raiseRefusal(req, {
        status: 400,
        messageKey: this.importService.resolveParseErrorKey(decoded.field),
        params: [decoded.rawValue],
        target: "in/correctedValue",
      });
      return;
    }
    const evaluation = await this.evaluationService.evaluateRow(decoded.fields, row);
    await this.rowData.updateRows([row.ID], {
      ...CsvSessionMapper.toDecodedPatch(decoded.fields),
      ...evaluation,
    });
  }

  /**
   * A row is editable only while its session is open and it is not cleared,
   * and then only in the elements its bucket allows.
   * @param row The stored row.
   * @param edited The elements the PATCH writes.
   * @returns Whether the PATCH may proceed.
   */
  private _isEditable(row: StagingRowRecord, edited: string[]): boolean {
    const open = row.sessionState === STAGING.STATE.OPEN && !row.isCleared;
    const allowed = open ? STAGING.EDITABLE[row.bucket] : [];
    return edited.every(key => allowed.includes(key));
  }

  /**
   * The elements a PATCH writes. A non-editable element sent with its stored
   * value is no edit: the New table writes through its session's newRows, which
   * carries the row's session and bucket, and counting those locks every row.
   * An editable one counts even unchanged, since writing it raises its flag.
   * @param data The PATCH's data.
   * @param row The stored row.
   * @returns The written elements.
   */
  private _listEditedKeys(data: Record<string, unknown>, row: StagingRowRecord): string[] {
    const stored = row as unknown as Record<string, unknown>;
    const editable = STAGING.EDITABLE[row.bucket];
    return Object.keys(data).filter(
      key => !STAGING.NOT_EDITS.includes(key) && (editable.includes(key) || data[key] !== stored[key]),
    );
  }
}
