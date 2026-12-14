import type cds from "@sap/cds";

import { CsvRowActionService } from "./csvRowActionService.js";
import { CsvSessionMapper } from "./csvSessionMapper.js";
import { CsvSessionReviewValidator } from "./csvSessionReviewValidator.js";
import { STAGING } from "./constants.js";
import type { CategoryValues, StagingRowRecord } from "./types.js";

/**
 * Categorizes many staged rows at once: Clear with its propagation, Undo
 * Clear, Clear All Matching, and Apply to Selected. Each works on the stored
 * rows of one open session, so the review's state never lives in the browser.
 */
export class CsvSessionClearService extends CsvRowActionService {
  /**
   * Copies the source row's three values, empties included, onto every target
   * and marks them set by the user. Every target is checked before any write.
   * @param req Request carrying sourceRow_ID and targetRow_IDs.
   */
  async applyCategorization(req: cds.Request): Promise<void> {
    const targetIds = req.data.targetRow_IDs as string[] | null;
    const errors = CsvSessionReviewValidator.validateApplyTargets(targetIds);
    if (errors.length > 0) {
      this._raiseErrors(req, errors);
      return;
    }
    const source = await this.rowData.readRow(String(req.data.sourceRow_ID));
    const targets = await this.rowData.listRows(targetIds as string[]);
    const applicable =
      this._isOpenNewRow(source, false) &&
      targets.length === new Set(targetIds).size &&
      targets.every(target => this._isOpenNewRow(target, false) && target.session_ID === source.session_ID);
    if (!applicable) {
      this._rejectAction(req);
      return;
    }
    await this.rowData.updateRows(targetIds as string[], {
      ...CsvSessionMapper.toCategoryValues(source),
      ...CsvSessionMapper.toAllFlagsSet(),
    });
  }

  /**
   * Confirms an uncleared New row and fills its same-description siblings that
   * carry none of the three values, remembering each sibling's flags for Undo.
   * @param req The bound action request.
   */
  async clearRow(req: cds.Request): Promise<void> {
    const row = await this._readActionRow(req);
    if (!this._isOpenNewRow(row, false)) {
      this._rejectAction(req);
      return;
    }
    await this.rowData.updateRows([row.ID], { isCleared: true });
    if (!this._hasValue(row)) {
      return;
    }
    const siblings = await this.rowData.listOpenNewRows(row.session_ID, row.rawDescription);
    for (const sibling of siblings.filter(candidate => !this._hasValue(candidate))) {
      await this.rowData.updateRows([sibling.ID], CsvSessionMapper.toFillPatch(row, sibling));
    }
  }

  /**
   * Confirms every uncleared New row of the row's description that carries a
   * value; a row with nothing set is left for the user to look at.
   * @param req The bound action request.
   */
  async clearMatchingRows(req: cds.Request): Promise<void> {
    const row = await this._readActionRow(req);
    if (!this._isOpenNewRow(row, false)) {
      this._rejectAction(req);
      return;
    }
    await this.rowData.clearValuedRows(row.session_ID, row.rawDescription);
  }

  /**
   * Reopens a cleared row and reverts each row its Clear filled that is still
   * uncleared and still holds its values; a row the user changed since keeps them.
   * @param req The bound action request.
   */
  async restoreClearedRow(req: cds.Request): Promise<void> {
    const row = await this._readActionRow(req);
    if (!this._isOpenNewRow(row, true)) {
      this._rejectAction(req);
      return;
    }
    await this.rowData.updateRows([row.ID], { isCleared: false });
    for (const filled of await this.rowData.listFilledRows(row.ID)) {
      const untouched = !filled.isCleared && this._hasSameValues(filled, row);
      await this.rowData.updateRows(
        [filled.ID],
        untouched ? CsvSessionMapper.toRevertPatch(filled) : CsvSessionMapper.toFillRelease(),
      );
    }
  }

  /**
   * Whether a row carries any of the three categorization values.
   * @param row The row.
   * @returns True when a vendor, purchase type or earning category is set.
   */
  private _hasValue(row: CategoryValues): boolean {
    return Boolean(row.vendor_ID || row.purchaseType_ID || row.earningCategory_ID);
  }

  /**
   * Whether a row still holds exactly another row's three values.
   * @param row The row to check.
   * @param source The row whose values it was given.
   * @returns True when all three match.
   */
  private _hasSameValues(row: CategoryValues, source: CategoryValues): boolean {
    return (
      row.vendor_ID === source.vendor_ID &&
      row.purchaseType_ID === source.purchaseType_ID &&
      row.earningCategory_ID === source.earningCategory_ID
    );
  }

  /**
   * Whether a row is a New row of an open session in the given cleared state.
   * @param row The row, if it exists.
   * @param cleared The cleared state the action needs.
   * @returns Whether the action applies.
   */
  private _isOpenNewRow(row: StagingRowRecord | undefined, cleared: boolean): row is StagingRowRecord {
    return this._isInBucket(row, STAGING.BUCKET.NEW) && Boolean(row.isCleared) === cleared;
  }
}
