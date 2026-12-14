import { BULK_MESSAGE, SPLIT_MESSAGE } from "./constants.js";
import type {
  BulkCategorizeCommand,
  ReCategorizeCommand,
  SplitCommand,
  TransactionValidationError,
} from "./types.js";

/**
 * Validates transaction-processing inputs: split share rules (either/or, and a
 * share within 0 and the transaction total) and a non-empty selection for bulk
 * categorize and re-categorize.
 */
export class TransactionValidator {
  /**
   * Validates a split request against the transaction's absolute amount. The
   * user supplies exactly one of percentage or dollar share, and the resulting
   * share must fall within 0 and the full amount. The percentage's own 0–100
   * range is enforced by @assert.range on the action parameter.
   * @param command The split request.
   * @param absAmount The transaction amount's absolute value (the ceiling).
   * @param share The pre-computed dollar share the split will persist.
   * @returns Validation errors, empty when the split is valid.
   */
  static validateSplit(
    command: SplitCommand,
    absAmount: number,
    share: number,
  ): TransactionValidationError[] {
    const errors: TransactionValidationError[] = [];
    const pctGiven = command.mySharePct !== null;
    const amountGiven = command.myShareAmount !== null;
    if (pctGiven === amountGiven) {
      errors.push({
        field: "mySharePct",
        messageKey: pctGiven
          ? SPLIT_MESSAGE.ENTER_ONE_INPUT
          : SPLIT_MESSAGE.NO_INPUT,
      });
      return errors;
    }
    if (share < 0) {
      errors.push({
        field: "myShareAmount",
        messageKey: SPLIT_MESSAGE.AMOUNT_NEGATIVE,
      });
      return errors;
    }
    if (share > absAmount) {
      errors.push({
        field: "myShareAmount",
        messageKey: SPLIT_MESSAGE.AMOUNT_EXCEEDS_TOTAL,
      });
    }
    return errors;
  }

  /**
   * Validates a bulk categorization request: at least one row must be selected.
   * The vendor is enforced declaratively by @mandatory on the action param, so
   * only the empty-selection guard (which @mandatory cannot express) lives here.
   * @param command The bulk categorization request.
   * @returns Validation errors, empty when the request is valid.
   */
  static validateBulkCategorize(
    command: BulkCategorizeCommand,
  ): TransactionValidationError[] {
    const errors: TransactionValidationError[] = [];
    if (command.transactionIds.length === 0) {
      errors.push({
        field: "transactionIds",
        messageKey: BULK_MESSAGE.NO_SELECTION,
      });
    }
    return errors;
  }

  /**
   * Validates a re-categorize request: at least one row must be selected before
   * categorization is re-run over the selection.
   * @param command The re-categorize request.
   * @returns Validation errors, empty when the request is valid.
   */
  static validateReCategorize(
    command: ReCategorizeCommand,
  ): TransactionValidationError[] {
    const errors: TransactionValidationError[] = [];
    if (command.transactionIds.length === 0) {
      errors.push({
        field: "transactionIds",
        messageKey: BULK_MESSAGE.NO_SELECTION,
      });
    }
    return errors;
  }
}
