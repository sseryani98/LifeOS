// Names the TransactionService members that carry a split's My Share, so the
// percent contract is read at every surface the share crosses.

/** Where My Share sits in the compiled TransactionService CSDL. */
export const SHARE_PERCENT_SURFACE = {
  SERVICE: "TransactionService",
  SPLITS_ENTITY: "TransactionSplits",
  SPLITS_TARGET: "TransactionService.TransactionSplits",
  FIELD_GROUP: "@UI.FieldGroup#General",
  PROPERTY: "mySharePct",
  SPLIT_ACTION: "splitTransaction",
  SPLIT_RESULT: "SplitResult",
  SPLIT_SUGGESTION: "SplitSuggestion",
} as const;

/** A 0–100 percent to two decimals, the share every surface declares. */
export const SHARE_PERCENT_DECIMAL = {
  type: "Edm.Decimal",
  precision: 5,
  scale: 2,
} as const;
