import type { CsvValidationError } from "./types.js";

/** Input checks of the row review: PATCHed values, apply targets and corrections. */
export class CsvSessionReviewValidator {
  /**
   * Refuses an apply with no target: it would copy nothing yet report success.
   * @param targetRowIds The rows the source's values are copied onto.
   * @returns Validation errors, empty when there is a target.
   */
  static validateApplyTargets(
    targetRowIds: readonly string[] | null | undefined,
  ): CsvValidationError[] {
    return targetRowIds?.length
      ? []
      : [{ field: "targetRow_IDs", messageKey: "ingestion.csv.applyNeedsTwoRows" }];
  }

  /**
   * Refuses an empty correction: re-reading the line with it would fail the same way.
   * @param correctedValue The value the user typed into the failed cell.
   * @returns Validation errors, empty when a value is typed.
   */
  static validateCorrection(
    correctedValue: string | null | undefined,
  ): CsvValidationError[] {
    return correctedValue?.trim()
      ? []
      : [{ field: "correctedValue", messageKey: "csv.correctionRequired" }];
  }

  /**
   * Refuses a card outside the session's attribution cards. An emptied card is
   * left to validateRowPatch, so the refusal stays a single error.
   * @param patch The elements the PATCH writes.
   * @param attributionCardIds The session's card and its supplementaries.
   * @returns Validation errors, empty when the card is attributable or not written.
   */
  static validateRowCard(
    patch: Readonly<Record<string, unknown>>,
    attributionCardIds: readonly string[],
  ): CsvValidationError[] {
    const cardId = patch.cardInstance_ID;
    return typeof cardId === "string" && !attributionCardIds.includes(cardId)
      ? [{ field: "cardInstance_ID", messageKey: "csv.rowCardNotAttributable" }]
      : [];
  }

  /**
   * Refuses each parsed value the PATCH empties; an absent key is not an emptied one.
   * @param patch The elements the PATCH writes.
   * @returns One error per emptied value.
   */
  static validateRowPatch(
    patch: Readonly<Record<string, unknown>>,
  ): CsvValidationError[] {
    return CsvSessionReviewValidator.REQUIRED_VALUES.filter(
      required => required.field in patch && patch[required.field] === null,
    ).map(required => ({ ...required }));
  }

  /** The parsed values a Transaction needs, each with the key its refusal carries. */
  private static readonly REQUIRED_VALUES: readonly CsvValidationError[] = [
    { field: "postedAt", messageKey: "csv.rowDateRequired" },
    { field: "amount", messageKey: "csv.rowAmountInvalid" },
    { field: "rawDescription", messageKey: "csv.rowDescriptionRequired" },
    { field: "cardInstance_ID", messageKey: "csv.rowCardRequired" },
  ];
}
