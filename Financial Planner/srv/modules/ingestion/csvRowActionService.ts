import type cds from "@sap/cds";

import { BaseService } from "../shared/baseService.js";

import { STAGING } from "./constants.js";
import type { CsvStagingRowDataService } from "./csvStagingRowDataService.js";
import type { StagingRowRecord } from "./types.js";

/**
 * The contract every staged-row action shares: which row it acts on, when that
 * row is in a state the action applies to, and how it refuses otherwise. One
 * copy, so a row action cannot refuse differently from its siblings.
 */
export abstract class CsvRowActionService extends BaseService {
  protected readonly rowData: CsvStagingRowDataService;

  /**
   * Creates a row-action engine.
   * @param rowData Data access for staged rows.
   */
  constructor(rowData: CsvStagingRowDataService) {
    super("integration.csv");
    this.rowData = rowData;
  }

  /**
   * Whether a row exists, sits in an open session and is in the given bucket.
   * @param row The row, if it exists.
   * @param bucket The bucket the action applies to.
   * @returns Whether the action applies.
   */
  protected _isInBucket(row: StagingRowRecord | undefined, bucket: string): row is StagingRowRecord {
    return row?.sessionState === STAGING.STATE.OPEN && row.bucket === bucket;
  }

  /**
   * Reads the row a bound action is called on.
   * @param req The bound action request.
   * @returns The row, if it exists.
   */
  protected _readActionRow(req: cds.Request): Promise<StagingRowRecord | undefined> {
    return this.rowData.readRow(this._readBoundKey(req));
  }

  /**
   * Refuses an action the row's state does not offer.
   * @param req The request to refuse.
   */
  protected _rejectAction(req: cds.Request): void {
    this._raiseRefusal(req, { status: 409, messageKey: "ingestion.csv.actionNotAvailable" });
  }
}
