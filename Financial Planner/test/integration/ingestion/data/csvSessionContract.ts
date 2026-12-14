// The served contract of the CSV import session: the members the rework removes
// and adds, the guard each row action is offered under, the label code lists,
// and the review tables' columns as the annotations declare them.

/** The parse-and-save surface the staging rows replace. */
export const REMOVED_MEMBERS = [
  "parseCsvImport",
  "reclassifyCsvRow",
  "saveCsvImport",
  "CsvParseResult",
  "CsvClassifiedRow",
  "CsvExcludedRow",
  "CsvSaveRow",
] as const;

/** The operations the page calls with no row or session in hand. */
export const UNBOUND_OPERATIONS = [
  "startCsvImport",
  "applyCsvCategorization",
] as const;

/** The row actions, each with the calculated guard that offers it. */
export const ROW_ACTION_GUARDS = {
  clear: "in/canClear",
  clearMatching: "in/canClear",
  undoClear: "in/canUndoClear",
  skip: "in/canDecide",
  importAnyway: "in/canDecide",
  moveToNew: "in/canMoveToNew",
} as const;

/** The session actions. */
export const SESSION_ACTIONS = ["discard", "save"] as const;

/** What a row action refreshes: the session's counts and its three row tables. */
export const ROW_ACTION_SIDE_EFFECT_TARGETS = [
  "in/session",
  "in/session/newRows",
  "in/session/duplicateRows",
  "in/session/excludedRows",
] as const;

/** The edits that re-run dedup and categorization. */
export const REEVALUATE_SOURCES = [
  "postedAt",
  "amount",
  "rawDescription",
  "cardInstance_ID",
] as const;

/** What the re-run changes on the row. */
export const REEVALUATE_ROW_TARGETS = [
  "bucket",
  "vendor_ID",
  "purchaseType_ID",
  "earningCategory_ID",
] as const;

/** Where the re-run can move the row to, and the counts it changes. */
export const REEVALUATE_ENTITY_TARGETS = [
  "session",
  "session/newRows",
  "session/duplicateRows",
] as const;

/** Each label code list, its entity set, and exactly the codes and names it is seeded with. */
export const CODE_LISTS = {
  ImportSessionStateTypes: { open: "In Progress", saved: "Saved" },
  ImportBucketTypes: {
    new: "New",
    duplicate: "Potential Duplicate",
    excluded: "Excluded",
  },
  DuplicateDecisionTypes: {
    undecided: "Undecided",
    skip: "Skip",
    import: "Import Anyway",
  },
} as const;

/** The enum type each label code list labels, whose every code must have a seeded name. */
export const CODE_LIST_ENUMS = {
  ImportSessionStateTypes: "com.financialplanner.ImportSessionState",
  ImportBucketTypes: "com.financialplanner.ImportBucket",
  DuplicateDecisionTypes: "com.financialplanner.DuplicateDecision",
} as const;

/** The Potential Duplicates table's columns, in order: CSV side, booked side, decision, then the three actions. */
export const DUPLICATE_TABLE_COLUMNS = [
  "postedAt",
  "rawDescription",
  "amount",
  "matchedPostedAt",
  "matchedRawDescription",
  "matchedAmount",
  "duplicateDecision",
  "skip",
  "importAnyway",
  "moveToNew",
] as const;

/** The four tables' LineItems, each by its target and qualifier. */
export const SESSION_LINE_ITEMS = [
  { TARGET: "CardInstances", QUALIFIER: "ImportCards" },
  { TARGET: "ImportStagingRows", QUALIFIER: "New" },
  { TARGET: "ImportStagingRows", QUALIFIER: "Duplicate" },
  { TARGET: "ImportStagingRows", QUALIFIER: "Excluded" },
] as const;

/** The row filters, in column order. */
export const STAGING_ROW_FILTERS = [
  "postedAt",
  "rawDescription",
  "amount",
] as const;

/** Row elements no table shows: the key, the flags, the guards and the colours. */
export const HIDDEN_ROW_ELEMENTS = [
  "ID",
  "createdAt",
  "vendorUserSet",
  "purchaseTypeUserSet",
  "earningCategoryUserSet",
  "canClear",
  "canUndoClear",
  "canDecide",
  "canMoveToNew",
  "bucketCriticality",
  "duplicateDecisionCriticality",
  "errorCriticality",
] as const;
