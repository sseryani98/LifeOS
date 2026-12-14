/** Card instances: one with an open import, one without, one whose sessions are all saved. */
export const CARD_INSTANCE_ID = {
  SCOTIA_GOLD: "3d9e2c41-7a5b-4f60-9b1e-2c8d4a6f0b01",
  AMEX_COBALT: "3d9e2c41-7a5b-4f60-9b1e-2c8d4a6f0b02",
  VISA_INFINITE: "3d9e2c41-7a5b-4f60-9b1e-2c8d4a6f0b03",
} as const;

/** Import session ids: the one a start creates, an open one, a saved one. */
export const SESSION_ID = {
  STARTED: "6b1f0e52-8c3d-4e27-a9f4-1d2c3b4a5e01",
  SCOTIA_OPEN: "6b1f0e52-8c3d-4e27-a9f4-1d2c3b4a5e02",
  SCOTIA_SAVED: "6b1f0e52-8c3d-4e27-a9f4-1d2c3b4a5e03",
  AMEX_OPEN: "6b1f0e52-8c3d-4e27-a9f4-1d2c3b4a5e04",
} as const;

/** The ImportSessions entity set's canonical path for the session a test drives. */
export const SESSION_PATH = {
  SCOTIA_OPEN: "/ImportSessions(6b1f0e52-8c3d-4e27-a9f4-1d2c3b4a5e02)",
} as const;

/** Staging rows the New table selection hands to Apply to Selected, in selection order. */
export const STAGING_ROW_ID = {
  AMAZON_FIRST: "a7c3e9d1-2b4f-4a68-8e0c-9f1d2e3c4b01",
  AMAZON_SECOND: "a7c3e9d1-2b4f-4a68-8e0c-9f1d2e3c4b02",
  COFFEE: "a7c3e9d1-2b4f-4a68-8e0c-9f1d2e3c4b03",
} as const;

/** The purchase category a new Purchase Type is filed under. */
export const PURCHASE_CATEGORY_ID = {
  SHOPPING: "e2d4f6a8-1c3e-4b5d-9f7a-0b2c4d6e8f01",
} as const;

/** Wizard steps the page records on the session. */
export const WIZARD_STEP = {
  SAVE: 3,
} as const;

/** Uploaded CSV files, as the step-1 reader yields them. */
export const CSV_FILE = {
  JANUARY: {
    name: "scotia-2026-01.csv",
    content: "Date,Description,Amount\n2026-01-03,AMZN MKTP US,-42.10",
  },
  FEBRUARY: {
    name: "scotia-2026-02.csv",
    content: "Date,Description,Amount\n2026-02-07,TIM HORTONS #1123,-4.25",
  },
  UNREADABLE_NAME: "scotia-2026-03.csv",
} as const;

/** The session startCsvImport answers with: open, at the review step, no Card column. */
export const STARTED_SESSION = {
  ID: SESSION_ID.STARTED,
  cardInstance_ID: CARD_INSTANCE_ID.SCOTIA_GOLD,
  state: "open",
  wizardStep: 2,
  showCardColumn: false,
} as const;

/**
 * Every stored session, ordered so a lookup that ignores the card returns the Amex
 * one and a lookup that ignores the state returns the saved Scotia one.
 */
export const SESSION_ROWS = {
  STORED: [
    {
      ID: SESSION_ID.SCOTIA_SAVED,
      cardInstance_ID: CARD_INSTANCE_ID.SCOTIA_GOLD,
      state: "saved",
      wizardStep: 3,
    },
    {
      ID: SESSION_ID.AMEX_OPEN,
      cardInstance_ID: CARD_INSTANCE_ID.AMEX_COBALT,
      state: "open",
      wizardStep: 2,
    },
    {
      ID: SESSION_ID.SCOTIA_OPEN,
      cardInstance_ID: CARD_INSTANCE_ID.SCOTIA_GOLD,
      state: "open",
      wizardStep: 3,
    },
  ],
} as const;

/** Names typed into the create-reference dialog. */
export const REFERENCE_NAME = {
  VENDOR: "Amazon Marketplace",
  PURCHASE_TYPE: "Online Marketplace",
} as const;

/** The reference rows the backend answers a create with. */
export const CREATED_REFERENCE = {
  VENDOR: { ID: "c41a7e20-3b6d-4f95-8a02-6e1d9b3c5f10", name: "Amazon Marketplace" },
  PURCHASE_TYPE: { ID: "c41a7e20-3b6d-4f95-8a02-6e1d9b3c5f20", name: "Online Marketplace" },
} as const;

/** The post-import summary the save action returns. */
export const IMPORT_SUMMARY = {
  importLogId: "5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c01",
  transactionCount: 3,
  totalAmount: -55,
  topVendorName: "Amazon",
  newVendorNames: ["Corner Cafe"],
} as const;

/** A summary whose rows matched no vendor and created none, as an all-uncategorized import returns it. */
export const IMPORT_SUMMARY_NO_VENDORS = {
  importLogId: "5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c02",
  transactionCount: 2,
  totalAmount: -55.4,
  topVendorName: null,
  newVendorNames: [],
} as const;

/** The rejection a refused OData call surfaces. */
export const SERVICE_FAILURE = {
  UNDECIDED_DUPLICATES: "Decide 2 potential duplicates before saving",
  SESSION_OPEN: "This card already has an import in progress",
  ROW_NOT_AVAILABLE: "This action is not available for the row in its current state",
  VENDOR_NAME_TAKEN: "A vendor with this name already exists",
} as const;

/** The create dialog as the user leaves it before pressing Create: a vendor, named. */
export const CREATE_DIALOG_STATE = {
  VENDOR: {
    title: "New Vendor",
    entitySet: "/Vendors",
    needsCategory: false,
    name: REFERENCE_NAME.VENDOR,
    categoryId: "",
  },
} as const;

/** The ids of the two New rows the user selects before Apply to Selected, source first. */
export const SELECTED_ROW_IDS = [STAGING_ROW_ID.AMAZON_FIRST, STAGING_ROW_ID.AMAZON_SECOND] as const;

/** OData paths the service binds — literal copies of the server contract, asserted as such. */
export const ODATA_PATH = {
  START: "/startCsvImport(...)",
  APPLY_CATEGORIZATION: "/applyCsvCategorization(...)",
  DISCARD: "TransactionService.discard(...)",
  SAVE: "TransactionService.save(...)",
  IMPORT_SESSIONS: "/ImportSessions",
  STAGING_ROWS: "/ImportStagingRows",
  VENDORS: "/Vendors",
  PURCHASE_TYPES: "/PurchaseTypes",
} as const;

/**
 * The New table as its presentation variant describes it. Only the Card entry's name
 * is the contract: a custom column is keyed "CustomColumn::<key>". ORDERING uses the
 * variant's own property names, which is why it is not SCREAMING_SNAKE.
 */
export const NEW_TABLE = {
  COLUMNS: [
    "CustomColumn::dateColumn",
    "CustomColumn::descriptionColumn",
    "CustomColumn::amountColumn",
    "CustomColumn::vendorColumn",
    "CustomColumn::purchaseTypeColumn",
    "CustomColumn::earningCategoryColumn",
    "CustomColumn::cardColumn",
    "DataFieldForAction::TransactionService.clear",
    "DataFieldForAction::TransactionService.clearMatching",
    "DataFieldForAction::TransactionService.undoClear",
  ],
  COLUMNS_WITHOUT_CARD: [
    "CustomColumn::dateColumn",
    "CustomColumn::descriptionColumn",
    "CustomColumn::amountColumn",
    "CustomColumn::vendorColumn",
    "CustomColumn::purchaseTypeColumn",
    "CustomColumn::earningCategoryColumn",
    "DataFieldForAction::TransactionService.clear",
    "DataFieldForAction::TransactionService.clearMatching",
    "DataFieldForAction::TransactionService.undoClear",
  ],
  COLUMNS_CARD_AFTER_DATE: [
    "CustomColumn::dateColumn",
    "CustomColumn::cardColumn",
    "CustomColumn::descriptionColumn",
    "CustomColumn::amountColumn",
    "CustomColumn::vendorColumn",
    "CustomColumn::purchaseTypeColumn",
    "CustomColumn::earningCategoryColumn",
    "DataFieldForAction::TransactionService.clear",
    "DataFieldForAction::TransactionService.clearMatching",
    "DataFieldForAction::TransactionService.undoClear",
  ],
  EDITORS_ONLY: [
    "CustomColumn::dateColumn",
    "CustomColumn::descriptionColumn",
    "CustomColumn::amountColumn",
    "CustomColumn::vendorColumn",
    "CustomColumn::purchaseTypeColumn",
    "CustomColumn::earningCategoryColumn",
  ],
  CARD_ENTRY: "CustomColumn::cardColumn",
  ORDERING: {
    GroupBy: ["rawDescription"],
    SortOrder: [{ Property: "rawDescription", Descending: false }],
  },
} as const;

/** Where the contract journey starts and the view its controls live in. */
export const JOURNEY_PAGE = {
  VIEW_NAME: "com.financialplanner.csvimportwizard.view.CsvImportWizard",
  ADMIN_SERVICE: "/service/adminSvcs/",
} as const;

/** The app frame: wide enough that the New table keeps every column in its row rather than behind Show Details. */
export const JOURNEY_FRAME = {
  source: "/index.html#/CsvImport",
  autoWait: true,
  timeout: 120,
  width: 2400,
  height: 1200,
} as const;

/** A laptop-sized app frame, shell navigation included: the review tables must keep their row actions in the row here too. */
export const JOURNEY_LAPTOP_FRAME = {
  source: "/index.html#/CsvImport",
  autoWait: true,
  timeout: 120,
  width: 1440,
  height: 900,
} as const;

/** The page's controls the journey addresses by their view-local id. */
export const JOURNEY_CONTROL = {
  CARD_TABLE: "idImportCardsTable",
  NEW_TABLE: "idNewRowsTable",
  DUPLICATE_TABLE: "idDuplicateRowsTable",
  EXCLUDED_TABLE: "idExcludedRowsTable",
  FILE_UPLOADER: "idCsvFileUploader",
  DROP_ZONE: "idDropZoneVBox",
  FILE_NAMES: "idFileNamesMessageStrip",
  PARSE_REVIEW: "idParseReviewButton",
  CONTINUE: "idContinueButton",
  SAVE_IMPORT: "idSaveImportButton",
  WIZARD: "idImportWizard",
  UPLOAD_STEP: "idUploadWizardStep",
  REVIEW_STEP: "idReviewWizardStep",
  CONFIRM_STEP: "idConfirmWizardStep",
  NEW_TAB: "idNewIconTabFilter",
  DUPLICATE_TAB: "idPotentialDuplicatesIconTabFilter",
  EXCLUDED_TAB: "idExcludedIconTabFilter",
  CLEARED_COUNT: "idClearedCountField",
  NEW_COUNT: "idNewCountField",
  CLEARED_AMOUNT: "idClearedAmountField",
  PROGRESS: "idProgressPercentProgressIndicator",
  TO_IMPORT: "idToImportCountField",
  DUPLICATES_SKIPPED: "idDuplicatesSkippedCountField",
  EXCLUDED: "idExcludedCountField",
  PENDING_SKIPPED: "idPendingSkippedCountField",
  CREATE_DIALOG: "idCreateReferenceDialog",
  CREATE_NAME: "idNameInput",
  CREATE_CATEGORY: "idPurchaseCategoriesComboBox",
  CREATE_CONFIRM: "idCreateConfirmButton",
  CREATE_CANCEL: "idCancelCreateButton",
  RESUME_DIALOG: "idResumeImportDialog",
  RESUME: "idResumeButton",
  DISCARD: "idDiscardButton",
} as const;

/** Cards the journey creates through AdminService: a Scotia card alone, an Amex card with one supplementary card. */
export const JOURNEY_CARD = {
  MARKET_CARDS: [
    {
      ID: "00000000-7e5d-4000-8000-000000000001",
      name: "Journey Scotia Gold",
      issuer_ID: "a1b2c3d4-0001-4000-8000-000000000004",
      cardNetwork_ID: "a1b2c3d4-0003-4000-8000-000000000001",
      cardType_code: "credit",
      cardSegment_code: "personal",
      feeStructure: "annual",
      feeAmount: 0,
      status: "active",
      offers: [{ ID: "00000000-7e5d-4000-8000-000000000011", name: "Journey Offer", fyf: true, isCurrent: true }],
    },
    {
      ID: "00000000-7e5d-4000-8000-000000000002",
      name: "Journey Amex Gold",
      issuer_ID: "a1b2c3d4-0001-4000-8000-000000000002",
      cardNetwork_ID: "a1b2c3d4-0003-4000-8000-000000000001",
      cardType_code: "charge",
      cardSegment_code: "personal",
      feeStructure: "annual",
      feeAmount: 0,
      status: "active",
      offers: [{ ID: "00000000-7e5d-4000-8000-000000000012", name: "Journey Offer", fyf: true, isCurrent: true }],
    },
  ],
  CARD_INSTANCES: [
    {
      ID: "00000000-7e5d-4000-8000-000000000021",
      marketCard_ID: "00000000-7e5d-4000-8000-000000000001",
      offer_ID: "00000000-7e5d-4000-8000-000000000011",
      lifecycleState: "Active",
      cardholderName: "JOURNEY SCOTIA HOLDER",
    },
    {
      ID: "00000000-7e5d-4000-8000-000000000022",
      marketCard_ID: "00000000-7e5d-4000-8000-000000000002",
      offer_ID: "00000000-7e5d-4000-8000-000000000012",
      lifecycleState: "Active",
      cardholderName: "JOURNEY MAIN",
    },
    {
      ID: "00000000-7e5d-4000-8000-000000000023",
      marketCard_ID: "00000000-7e5d-4000-8000-000000000002",
      offer_ID: "00000000-7e5d-4000-8000-000000000012",
      parentCardInstance_ID: "00000000-7e5d-4000-8000-000000000022",
      lifecycleState: "Active",
      cardholderName: "JOURNEY SUPP",
    },
  ],
  SCOTIA_HOLDER: "JOURNEY SCOTIA HOLDER",
  AMEX_MAIN_HOLDER: "JOURNEY MAIN",
  AMEX_SUPP_HOLDER: "JOURNEY SUPP",
  AMEX_ATTRIBUTION_IDS: ["00000000-7e5d-4000-8000-000000000022", "00000000-7e5d-4000-8000-000000000023"],
  AMEX_SUPP_ID: "00000000-7e5d-4000-8000-000000000023",
  AMEX_HOLDER_BY_ID: {
    "00000000-7e5d-4000-8000-000000000022": "JOURNEY MAIN",
    "00000000-7e5d-4000-8000-000000000023": "JOURNEY SUPP",
  },
} as const;

/** The CSV exports the journey uploads; the Amex one follows its format's preamble and cardmember column. */
export const JOURNEY_FILE = {
  AMEX: {
    name: "journey-amex.csv",
    content: [
      ...Array.from({ length: 11 }, (_unused, index) => `Statement line ${index + 1}`),
      "Date,Description,Cardmember,Amount",
      "03 Nov. 2026,AMZN MKTP US,JOURNEY MAIN,25.00",
      "04 Nov. 2026,AMZN MKTP US,JOURNEY MAIN,10.00",
      "04 Nov. 2026,PADEL HAUS TORONTO NOV,JOURNEY MAIN,40.00",
      "05 Nov. 2026,UNKNOWN SHOP,JOURNEY SUPP,15.00",
      "not a date,BROKEN ROW,JOURNEY MAIN,7.00",
    ].join("\n"),
  },
  SCOTIA: {
    name: "journey-scotia.csv",
    content: "Date,Description,Amount,Status\n2026-11-07,CORNER CAFE,4.50,posted\n",
  },
} as const;

/**
 * The parsed Amex rows the journey drives, told apart by their amount; the Padel row arrives with its
 * vendor suggested. BROKEN is the excluded line's amount once its date is corrected.
 */
export const JOURNEY_ROW = {
  AMAZON_FIRST: -25,
  AMAZON_SECOND: -10,
  PADEL: -40,
  SUPPLEMENTARY: -15,
  AMAZON_DESCRIPTION: "AMZN MKTP US",
  EDITED_DESCRIPTION: "PADEL HAUS TORONTO DEC",
  CHOSEN_PURCHASE_TYPE: "Coffee",
  SUGGESTED_VENDOR: "Padel Haus",
  PROPAGATED_VENDOR: "Padel Haus",
  PROPAGATED_PURCHASE_TYPE: "Amazon",
  NO_VALUE: "",
  BROKEN: -7,
  BROKEN_DESCRIPTION: "BROKEN ROW",
  CORRECTED_DATE: "06 Nov. 2026",
} as const;

/** The row properties the journey's editors are bound to. */
export const JOURNEY_PATH = {
  DESCRIPTION: "rawDescription",
  CORRECTED_VALUE: "correctedValue",
  VENDOR: "vendor_ID",
  PURCHASE_TYPE: "purchaseType_ID",
} as const;

/** The wizard's steps, as its progress counts them. */
export const JOURNEY_STEP = {
  REVIEW: 2,
  CONFIRM: 3,
} as const;

/** What the page shows, as its annotations and i18n declare it. */
export const JOURNEY_LABEL = {
  CARD_COLUMNS: ["Card", "Cardholder Name", "Import"],
  NEW_COLUMNS: [
    "Date",
    "Description",
    "Amount",
    "Vendor",
    "Purchase Type",
    "Earning Category",
    "Card",
    "Clear",
    "Clear All Matching",
    "Undo",
  ],
  DUPLICATE_COLUMNS: [
    "CSV Date",
    "CSV Description",
    "CSV Amount",
    "Existing Date",
    "Existing Description",
    "Existing Amount",
    "Decision",
    "Skip",
    "Import Anyway",
    "Move to New",
  ],
  EXCLUDED_COLUMNS: ["Row", "File", "Field", "Raw Cells", "Corrected Value", "Move to New"],
  NEW_HIGH_COLUMNS: [
    "Description",
    "Amount",
    "Vendor",
    "Purchase Type",
    "Clear",
    "Clear All Matching",
    "Undo",
  ],
  DUPLICATE_HIGH_COLUMNS: ["CSV Date", "CSV Description", "CSV Amount", "Decision", "Skip", "Import Anyway", "Move to New"],
  CARD_COLUMN: "Card",
  NEW_TABLE_TITLE: "New (4)",
  IN_PROGRESS: "In Progress",
  NO_IMPORT: "",
  RESUME_TITLE: "Import in Progress",
  NEW_VENDOR_TITLE: "New Vendor",
  NEW_PURCHASE_TYPE_TITLE: "New Purchase Type",
  APPLY_SELECTED: "Apply to Selected",
  NEW_VENDOR: "New Vendor",
  NEW_PURCHASE_TYPE: "New Purchase Type",
  CLEAR: "Clear",
  UNDO_CLEAR: "Undo",
  MOVE_TO_NEW: "Move to New",
  SELECT_TWO: "Select at least two rows to apply categorization",
  NAME_REQUIRED: "A name is required",
  NO_ROWS_TO_SAVE: "There are no cleared rows to import",
  NEW_VENDOR_NAME: "Journey Corner Store",
  NEW_PURCHASE_TYPE_NAME: "Journey Snacks",
} as const;

/** The review's counts as the session serves them, before and after the journey clears a row. */
export const JOURNEY_COUNT = {
  PARSED: { NEW: "4", DUPLICATE: "0", EXCLUDED: "1", CLEARED: "0", CLEARED_AMOUNT: "0.00", PERCENT: 0 },
  CLEARED_ONE: { CLEARED: "1", NEW: "4", CLEARED_AMOUNT: "-15.00", PERCENT: 25 },
  CLEARED_TWO: { CLEARED: "2", NEW: "4", CLEARED_AMOUNT: "-40.00", PERCENT: 50 },
  CORRECTED: { NEW: "5", EXCLUDED: "0" },
  CONFIRM_EMPTY: { TO_IMPORT: "0", DUPLICATES_SKIPPED: "0", EXCLUDED: "1", PENDING_SKIPPED: "0" },
  CONFIRM_ONE: { TO_IMPORT: "1", DUPLICATES_SKIPPED: "0", EXCLUDED: "1", PENDING_SKIPPED: "0" },
  CONFIRM_CORRECTED: { TO_IMPORT: "1", DUPLICATES_SKIPPED: "0", EXCLUDED: "0", PENDING_SKIPPED: "0" },
} as const;

/** The card's open import as findOpenSession hands it back, paused on the review step. */
export const OPEN_SESSION_REF = { ID: SESSION_ID.SCOTIA_OPEN, wizardStep: 2 } as const;
