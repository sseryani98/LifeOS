/** OData V4 operation and entity-set paths the CsvImportWizardService binds. */
export const ODATA_PATH = {
  START: "/startCsvImport(...)",
  APPLY_CATEGORIZATION: "/applyCsvCategorization(...)",
  DISCARD: "TransactionService.discard(...)",
  SAVE: "TransactionService.save(...)",
  IMPORT_SESSIONS: "/ImportSessions",
} as const;

/** The session state a card's resumable import is in. */
export const SESSION_STATE = {
  OPEN: "open",
} as const;

/** The wizard's steps, as the session's wizardStep stores them. */
export const WIZARD_STEP = {
  UPLOAD: 1,
  REVIEW: 2,
  CONFIRM: 3,
} as const;

/** The New table's Card column as its presentation variant names it. */
export const NEW_TABLE = {
  CARD_ENTRY: "CustomColumn::cardColumn",
  ACTION_PREFIX: "DataFieldForAction::",
} as const;

/** The create dialog per reference entity: its entity set and title. */
export const CREATE_DIALOG = {
  VENDOR: { ENTITY_SET: "/Vendors", TITLE_KEY: "newVendorTitle", NEEDS_CATEGORY: false },
  PURCHASE_TYPE: { ENTITY_SET: "/PurchaseTypes", TITLE_KEY: "newPurchaseTypeTitle", NEEDS_CATEGORY: true },
  EARNING_CATEGORY: {
    ENTITY_SET: "/EarningCategories",
    TITLE_KEY: "newEarningCategoryTitle",
    NEEDS_CATEGORY: false,
  },
} as const;

/** Dialog fragments and the ids the controller closes them by. */
export const DIALOG = {
  CREATE: {
    FRAGMENT: "com.financialplanner.csvimportwizard.view.CreateReferenceDialog",
    ID: "idCreateReferenceDialog",
    MODEL: "create",
  },
  RESUME: {
    FRAGMENT: "com.financialplanner.csvimportwizard.view.ResumeImportDialog",
    ID: "idResumeImportDialog",
  },
} as const;

/** Controls the controller reaches for structural work: wizard paging, the drop zone, the New table's variant. */
export const CONTROL_ID = {
  WIZARD: "idImportWizard",
  DROP_ZONE: "idDropZoneVBox",
  NEW_TABLE: "idNewRowsTable",
  STEPS: ["idUploadWizardStep", "idReviewWizardStep", "idConfirmWizardStep"],
} as const;
