// Import sessions staged straight into the store, each in the state a spec's
// preconditions name. Every element follows the data model's staging row; a
// slot builder gives each row-action spec its own card, session and rows.

import {
  AMAZON_VENDOR,
  AUDIBLE_VENDOR,
  CINEPLEX_VENDOR,
  CORNER_CAFE_VENDOR,
  EARNING_CATEGORY_IDS,
  NETFLIX_VENDOR,
  PURCHASE_TYPE_IDS,
  REEVALUATE_SUPP_CARD,
  SCOTIA_CARDS,
  SCOTIA_FORMAT_NAME,
  SCOTIA_GOLD_MARKET_CARD,
  SCOTIA_GOLD_OFFER,
  SESSION_OPENED_AT,
  UNIMPORTED_NEW_VENDOR,
} from "./csvSessionWorld.js";
import { scotiaFile, scotiaLine } from "./csvSessionFiles.js";

/** A staged row with every element at the value a fresh, unset New row holds. */
const NEW_ROW = {
  bucket: "new",
  postedAt: null,
  amount: null,
  rawDescription: null,
  cardInstance_ID: null,
  vendor_ID: null,
  purchaseType_ID: null,
  earningCategory_ID: null,
  vendorUserSet: false,
  purchaseTypeUserSet: false,
  earningCategoryUserSet: false,
  suggestedVendor_ID: null,
  suggestedPurchaseType_ID: null,
  suggestedEarningCategory_ID: null,
  isCleared: false,
  filledBy_ID: null,
  matchedTransaction_ID: null,
  duplicateDecision: null,
  errorField: null,
  errorMessageKey: null,
  errorValue: null,
  correctedValue: null,
  rawLine: null,
} as const;

/** A row object as the store takes it. */
export type StagedRowSeed = Record<string, unknown> & { ID: string };

/**
 * Builds a staged row over the unset New row.
 * @param overrides The elements this row sets.
 * @returns The row as the store takes it.
 */
export const stagedRow = (
  overrides: Record<string, unknown> & { ID: string },
): StagedRowSeed => ({ ...NEW_ROW, ...overrides });

/** A booked transaction a duplicate row is matched to, as the store takes it. */
const BOOKED = {
  source: "csv",
  categorizationStatus: "uncategorized",
  isExcluded: false,
} as const;

/**
 * Builds a deterministic id for one slot's card, session, file, row or booking.
 * @param slot The spec's slot, so no two specs share a record.
 * @param kind The record kind.
 * @param index The record's number within its kind.
 * @returns A UUID unique to the slot, kind and index.
 */
export const slotId = (slot: number, kind: number, index: number): string => {
  const slotHex = slot.toString(16).padStart(2, "0");
  const kindHex = kind.toString(16).padStart(2, "0");
  return `c5e1${slotHex}${kindHex}-0000-4000-8000-${index.toString(16).padStart(12, "0")}`;
};

/** The excluded row's line, whose date the user corrects before Move to New. */
export const ROW_ACTION_EXCLUDED_LINE = {
  BAD_DATE: "not-a-date",
  DESCRIPTION: "CORRECTED ROW",
  AMOUNT: -12,
  CORRECTED_DATE: "2026-11-03",
  STILL_BAD_DATE: "not a date",
} as const;

/** The description the row-action session's Amazon rows share. */
export const AMAZON_DESCRIPTION = "AMZN MKTP US";

/**
 * Builds the row-action session: New rows R1 (Amazon, Electronics, Everything
 * Else) R2 R3 (nothing) R4 (Audible only) on "AMZN MKTP US", R5 "COFFEE", a
 * duplicate D1 and an excluded X1 with a bad date, on a card of its own.
 * @param slot The spec's slot.
 * @returns The card, the booked transaction D1 matches, the session and its ids.
 */
export const buildRowActionSession = (slot: number) => {
  const ids = {
    CARD: slotId(slot, 1, 1),
    SESSION: slotId(slot, 2, 1),
    FILE: slotId(slot, 3, 1),
    R1: slotId(slot, 4, 1),
    R2: slotId(slot, 4, 2),
    R3: slotId(slot, 4, 3),
    R4: slotId(slot, 4, 4),
    R5: slotId(slot, 4, 5),
    D1: slotId(slot, 4, 6),
    X1: slotId(slot, 4, 7),
    BOOKED: slotId(slot, 5, 1),
  };
  const card = {
    ID: ids.CARD,
    marketCard_ID: SCOTIA_GOLD_MARKET_CARD.ID,
    offer_ID: SCOTIA_GOLD_OFFER.ID,
    parentCardInstance_ID: null,
    lifecycleState: "active",
    cardholderName: "Sandro Seryani",
  };
  const booked = {
    ...BOOKED,
    ID: ids.BOOKED,
    cardInstance_ID: ids.CARD,
    amount: -50,
    postedAt: "2026-11-02",
    rawDescription: "LOBLAWS #1234",
  };
  const onCard = {
    session_ID: ids.SESSION,
    file_ID: ids.FILE,
    cardInstance_ID: ids.CARD,
  };
  const amazon = { ...onCard, rawDescription: AMAZON_DESCRIPTION };
  const session = {
    ID: ids.SESSION,
    cardInstance_ID: ids.CARD,
    state: "open",
    wizardStep: 2,
    showCardColumn: false,
    createdAt: SESSION_OPENED_AT,
    files: [
      {
        ID: ids.FILE,
        fileName: `row-actions-${slot}.csv`,
        fileContent: scotiaFile([
          scotiaLine("2026-11-01", AMAZON_DESCRIPTION, "20.00"),
          scotiaLine("2026-11-04", AMAZON_DESCRIPTION, "31.50"),
          scotiaLine("2026-11-05", AMAZON_DESCRIPTION, "8.99"),
          scotiaLine("2026-11-06", AMAZON_DESCRIPTION, "15.00"),
          scotiaLine("2026-11-07", "COFFEE", "4.50"),
          scotiaLine("2026-11-02", "LOBLAWS #1234", "50.00"),
          scotiaLine(
            ROW_ACTION_EXCLUDED_LINE.BAD_DATE,
            ROW_ACTION_EXCLUDED_LINE.DESCRIPTION,
            "12.00",
          ),
        ]),
        formatConfigName: SCOTIA_FORMAT_NAME,
        parsedRowCount: 7,
        skippedCount: 0,
      },
    ],
    rows: [
      stagedRow({
        ...amazon,
        ID: ids.R1,
        sourceRowNumber: 2,
        postedAt: "2026-11-01",
        amount: -20,
        vendor_ID: AMAZON_VENDOR.ID,
        purchaseType_ID: PURCHASE_TYPE_IDS.ELECTRONICS,
        earningCategory_ID: EARNING_CATEGORY_IDS.EVERYTHING_ELSE,
        suggestedVendor_ID: AMAZON_VENDOR.ID,
        suggestedPurchaseType_ID: PURCHASE_TYPE_IDS.ELECTRONICS,
        suggestedEarningCategory_ID: EARNING_CATEGORY_IDS.EVERYTHING_ELSE,
      }),
      stagedRow({
        ...amazon,
        ID: ids.R2,
        sourceRowNumber: 3,
        postedAt: "2026-11-04",
        amount: -31.5,
      }),
      stagedRow({
        ...amazon,
        ID: ids.R3,
        sourceRowNumber: 4,
        postedAt: "2026-11-05",
        amount: -8.99,
      }),
      stagedRow({
        ...amazon,
        ID: ids.R4,
        sourceRowNumber: 5,
        postedAt: "2026-11-06",
        amount: -15,
        vendor_ID: AUDIBLE_VENDOR.ID,
        vendorUserSet: true,
      }),
      stagedRow({
        ...onCard,
        ID: ids.R5,
        sourceRowNumber: 6,
        postedAt: "2026-11-07",
        amount: -4.5,
        rawDescription: "COFFEE",
      }),
      stagedRow({
        ...onCard,
        ID: ids.D1,
        bucket: "duplicate",
        sourceRowNumber: 7,
        postedAt: "2026-11-02",
        amount: -50,
        rawDescription: "LOBLAWS #1234",
        matchedTransaction_ID: ids.BOOKED,
        duplicateDecision: "undecided",
      }),
      stagedRow({
        ID: ids.X1,
        session_ID: ids.SESSION,
        file_ID: ids.FILE,
        bucket: "excluded",
        sourceRowNumber: 8,
        errorField: "date",
        errorMessageKey: "ingestion.csv.parseErrorDate",
        errorValue: ROW_ACTION_EXCLUDED_LINE.BAD_DATE,
        correctedValue: ROW_ACTION_EXCLUDED_LINE.BAD_DATE,
        rawLine: ", not-a-date, CORRECTED ROW, , posted, Debit, 12.00",
      }),
    ],
  };
  return { card, booked, session, ids };
};

/** The shape of one row-action slot. */
export type RowActionSession = ReturnType<typeof buildRowActionSession>;

/**
 * A booked transaction equal to the row-action excluded line once its date is
 * corrected, so Move to New must land the row among the duplicates.
 * @param slot The spec's slot.
 * @returns The booked transaction.
 */
export const buildCorrectedLineBooking = (slot: number) => ({
  ...BOOKED,
  ID: slotId(slot, 5, 2),
  cardInstance_ID: slotId(slot, 1, 1),
  amount: ROW_ACTION_EXCLUDED_LINE.AMOUNT,
  postedAt: ROW_ACTION_EXCLUDED_LINE.CORRECTED_DATE,
  rawDescription: ROW_ACTION_EXCLUDED_LINE.DESCRIPTION,
});

/** The row-action slots, one per spec that writes. */
export const ROW_ACTION_SLOTS = {
  APPLY: 1,
  CLEAR: 2,
  CLEAR_NEIGHBOUR: 3,
  UNDO: 4,
  CLEAR_MATCHING: 5,
  DECISIONS: 6,
  EXCLUDED_CORRECTION: 7,
  WRONG_BUCKET: 8,
  APPLY_REFUSALS: 9,
  PRIOR_FLAGS: 10,
  GUARDS: 11,
  CORRECTED_TO_DUPLICATE: 12,
  FILLED_THEN_CLEARED: 13,
  APPLY_NULLS: 14,
  PRIOR_FLAGS_UNDO: 15,
  EXCLUDED_STILL_BAD: 16,
  STORYLINE: 17,
  EMPTY_CLEAR: 18,
} as const;

/** The row-action session's New rows, by their key in its ids. */
export const ROW_ACTION_NEW_ROWS = ["R1", "R2", "R3", "R4", "R5"] as const;

/** The booked Netflix charge the re-evaluation card already holds. */
export const REEVALUATE_BOOKED = {
  ...BOOKED,
  ID: "c5e00040-0000-4000-8000-0000000000e1",
  cardInstance_ID: SCOTIA_CARDS.REEVALUATE.ID,
  amount: -16.99,
  postedAt: "2026-11-01",
  rawDescription: "NETFLIX.COM",
} as const;

/** The re-evaluation session's ids. */
export const REEVALUATE_IDS = {
  SESSION: "c5e00050-0000-4000-8000-000000000001",
  FILE: "c5e00051-0000-4000-8000-000000000001",
  R: "c5e00052-0000-4000-8000-000000000001",
  S: "c5e00052-0000-4000-8000-000000000002",
  CLEARED: "c5e00052-0000-4000-8000-000000000003",
  SUGGESTED: "c5e00052-0000-4000-8000-000000000004",
  ON_SUPP: "c5e00052-0000-4000-8000-000000000005",
  FLAGS: "c5e00052-0000-4000-8000-000000000006",
  NULLS: "c5e00052-0000-4000-8000-000000000007",
  DUPLICATE: "c5e00052-0000-4000-8000-000000000008",
  EXCLUDED: "c5e00052-0000-4000-8000-000000000009",
  NEW_FOR_CORRECTION: "c5e00052-0000-4000-8000-00000000000a",
  NOT_WRITABLE: "c5e00052-0000-4000-8000-00000000000b",
  FOREIGN_CARD: "c5e00052-0000-4000-8000-00000000000c",
  USER_CATEGORIZED: "c5e00052-0000-4000-8000-00000000000d",
  BATCHED: "c5e00052-0000-4000-8000-00000000000e",
  WRONG_AMOUNT: "c5e00052-0000-4000-8000-00000000000f",
  WRONG_DATE: "c5e00052-0000-4000-8000-000000000010",
} as const;

/** The misspelt Netflix description no pattern matches. */
export const MISSPELT_NETFLIX = "NETFLX";

/** Rows on the re-evaluation card, each owned by one PATCH spec. */
const reevaluateRow = (overrides: Record<string, unknown> & { ID: string }) =>
  stagedRow({
    session_ID: REEVALUATE_IDS.SESSION,
    file_ID: REEVALUATE_IDS.FILE,
    cardInstance_ID: SCOTIA_CARDS.REEVALUATE.ID,
    sourceRowNumber: 2,
    postedAt: "2026-11-01",
    amount: -16.99,
    rawDescription: MISSPELT_NETFLIX,
    ...overrides,
  });

/** An open session on the re-evaluation card, its Netflix rows misspelt so nothing matched at parse. */
export const REEVALUATE_SESSION = {
  ID: REEVALUATE_IDS.SESSION,
  cardInstance_ID: SCOTIA_CARDS.REEVALUATE.ID,
  state: "open",
  wizardStep: 2,
  showCardColumn: true,
  createdAt: SESSION_OPENED_AT,
  files: [
    {
      ID: REEVALUATE_IDS.FILE,
      fileName: "scotia-reevaluate.csv",
      fileContent: scotiaFile([
        scotiaLine("2026-11-01", MISSPELT_NETFLIX, "16.99"),
        scotiaLine("bad-date", "EXCLUDED LINE", "3.00"),
      ]),
      formatConfigName: SCOTIA_FORMAT_NAME,
      parsedRowCount: 2,
      skippedCount: 0,
    },
  ],
  rows: [
    reevaluateRow({ ID: REEVALUATE_IDS.R }),
    reevaluateRow({
      ID: REEVALUATE_IDS.S,
      postedAt: "2026-11-02",
      purchaseType_ID: PURCHASE_TYPE_IDS.GIFTS,
      purchaseTypeUserSet: true,
    }),
    reevaluateRow({
      ID: REEVALUATE_IDS.CLEARED,
      rawDescription: "CLEARED ROW",
      isCleared: true,
    }),
    reevaluateRow({
      ID: REEVALUATE_IDS.SUGGESTED,
      rawDescription: "NETFLIX PREMIUM",
      vendor_ID: NETFLIX_VENDOR.ID,
      suggestedVendor_ID: NETFLIX_VENDOR.ID,
    }),
    reevaluateRow({
      ID: REEVALUATE_IDS.ON_SUPP,
      rawDescription: "NETFLIX.COM",
      cardInstance_ID: REEVALUATE_SUPP_CARD.ID,
      vendor_ID: NETFLIX_VENDOR.ID,
      suggestedVendor_ID: NETFLIX_VENDOR.ID,
    }),
    reevaluateRow({ ID: REEVALUATE_IDS.FLAGS, rawDescription: "FLAGS ROW" }),
    reevaluateRow({ ID: REEVALUATE_IDS.NULLS, rawDescription: "NULLS ROW" }),
    reevaluateRow({
      ID: REEVALUATE_IDS.DUPLICATE,
      bucket: "duplicate",
      rawDescription: "NETFLIX.COM",
      matchedTransaction_ID: REEVALUATE_BOOKED.ID,
      duplicateDecision: "undecided",
    }),
    stagedRow({
      ID: REEVALUATE_IDS.EXCLUDED,
      session_ID: REEVALUATE_IDS.SESSION,
      file_ID: REEVALUATE_IDS.FILE,
      bucket: "excluded",
      sourceRowNumber: 3,
      errorField: "date",
      errorMessageKey: "ingestion.csv.parseErrorDate",
      errorValue: "bad-date",
      correctedValue: "bad-date",
      rawLine: ", bad-date, EXCLUDED LINE, , posted, Debit, 3.00",
    }),
    reevaluateRow({
      ID: REEVALUATE_IDS.NEW_FOR_CORRECTION,
      rawDescription: "CORRECTION TARGET",
    }),
    reevaluateRow({
      ID: REEVALUATE_IDS.NOT_WRITABLE,
      rawDescription: "NOT WRITABLE",
    }),
    reevaluateRow({
      ID: REEVALUATE_IDS.FOREIGN_CARD,
      rawDescription: "FOREIGN CARD ROW",
    }),
    reevaluateRow({
      ID: REEVALUATE_IDS.USER_CATEGORIZED,
      postedAt: "2026-11-03",
      vendor_ID: CINEPLEX_VENDOR.ID,
      vendorUserSet: true,
      earningCategory_ID: EARNING_CATEGORY_IDS.ENTERTAINMENT,
      earningCategoryUserSet: true,
    }),
    reevaluateRow({ ID: REEVALUATE_IDS.BATCHED, postedAt: "2026-11-04" }),
    reevaluateRow({
      ID: REEVALUATE_IDS.WRONG_AMOUNT,
      rawDescription: "NETFLIX.COM",
      amount: -16.98,
    }),
    reevaluateRow({
      ID: REEVALUATE_IDS.WRONG_DATE,
      rawDescription: "NETFLIX.COM",
      postedAt: "2026-11-03",
    }),
  ],
} as const;

/** FUT-027's card A session: open, with one file and two rows. */
export const OPEN_A_IDS = {
  SESSION: "c5e00050-0000-4000-8000-000000000002",
  FILE: "c5e00051-0000-4000-8000-000000000002",
  NEW_ROW: "c5e00052-0000-4000-8000-000000000021",
  EXCLUDED_ROW: "c5e00052-0000-4000-8000-000000000022",
} as const;

export const OPEN_A_SESSION = {
  ID: OPEN_A_IDS.SESSION,
  cardInstance_ID: SCOTIA_CARDS.OPEN_A.ID,
  state: "open",
  wizardStep: 2,
  showCardColumn: false,
  createdAt: SESSION_OPENED_AT,
  files: [
    {
      ID: OPEN_A_IDS.FILE,
      fileName: "scotia-open-a.csv",
      fileContent: scotiaFile([scotiaLine("2026-10-21", "OPEN A ROW", "7.00")]),
      formatConfigName: SCOTIA_FORMAT_NAME,
      parsedRowCount: 1,
      skippedCount: 0,
    },
  ],
  rows: [
    stagedRow({
      ID: OPEN_A_IDS.NEW_ROW,
      session_ID: OPEN_A_IDS.SESSION,
      file_ID: OPEN_A_IDS.FILE,
      cardInstance_ID: SCOTIA_CARDS.OPEN_A.ID,
      sourceRowNumber: 2,
      postedAt: "2026-10-21",
      amount: -7,
      rawDescription: "OPEN A ROW",
    }),
    stagedRow({
      ID: OPEN_A_IDS.EXCLUDED_ROW,
      session_ID: OPEN_A_IDS.SESSION,
      file_ID: OPEN_A_IDS.FILE,
      bucket: "excluded",
      sourceRowNumber: 3,
      errorField: "amount",
      errorMessageKey: "ingestion.csv.parseErrorAmount",
      errorValue: "abc",
      correctedValue: "abc",
      rawLine: ", 2026-10-22, OPEN A BAD, , posted, Debit, abc",
    }),
  ],
} as const;

/** A session already saved, with nothing left staged. */
export const SAVED_SESSION = {
  ID: "c5e00050-0000-4000-8000-000000000003",
  cardInstance_ID: SCOTIA_CARDS.SAVED_ALREADY.ID,
  state: "saved",
  wizardStep: 3,
  showCardColumn: false,
  createdAt: SESSION_OPENED_AT,
  files: [],
  rows: [],
} as const;

/** The counts session's ids. */
export const COUNTS_IDS = {
  SESSION: "c5e00050-0000-4000-8000-000000000004",
  FILE_ONE: "c5e00051-0000-4000-8000-000000000041",
  FILE_TWO: "c5e00051-0000-4000-8000-000000000042",
  CLEARED: "c5e00052-0000-4000-8000-000000000041",
  TO_CLEAR: "c5e00052-0000-4000-8000-000000000042",
  UNTOUCHED: "c5e00052-0000-4000-8000-000000000043",
  SKIPPED: "c5e00052-0000-4000-8000-000000000044",
  IMPORTED: "c5e00052-0000-4000-8000-000000000045",
  EXCLUDED: "c5e00052-0000-4000-8000-000000000046",
  BOOKED: "c5e00040-0000-4000-8000-000000000041",
} as const;

/** The transaction both counts-session duplicates are matched to. */
export const COUNTS_BOOKED = {
  ...BOOKED,
  ID: COUNTS_IDS.BOOKED,
  cardInstance_ID: SCOTIA_CARDS.COUNTS.ID,
  amount: -9.99,
  postedAt: "2026-10-12",
  rawDescription: "BOOKED ALREADY",
} as const;

const countsRow = (overrides: Record<string, unknown> & { ID: string }) =>
  stagedRow({
    session_ID: COUNTS_IDS.SESSION,
    file_ID: COUNTS_IDS.FILE_ONE,
    cardInstance_ID: SCOTIA_CARDS.COUNTS.ID,
    sourceRowNumber: 2,
    postedAt: "2026-10-12",
    ...overrides,
  });

/** Three New rows (one cleared at −25.00, one uncleared at −10.00), a skipped and an imported duplicate, one Excluded row, files skipping 1 and 3. */
export const COUNTS_SESSION = {
  ID: COUNTS_IDS.SESSION,
  cardInstance_ID: SCOTIA_CARDS.COUNTS.ID,
  state: "open",
  wizardStep: 2,
  showCardColumn: false,
  createdAt: SESSION_OPENED_AT,
  files: [
    {
      ID: COUNTS_IDS.FILE_ONE,
      fileName: "counts-one.csv",
      fileContent: scotiaFile([
        scotiaLine("2026-10-12", "COUNTS ONE", "25.00"),
      ]),
      formatConfigName: SCOTIA_FORMAT_NAME,
      parsedRowCount: 4,
      skippedCount: 1,
    },
    {
      ID: COUNTS_IDS.FILE_TWO,
      fileName: "counts-two.csv",
      fileContent: scotiaFile([
        scotiaLine("2026-10-13", "COUNTS TWO", "10.00"),
      ]),
      formatConfigName: SCOTIA_FORMAT_NAME,
      parsedRowCount: 2,
      skippedCount: 3,
    },
  ],
  rows: [
    countsRow({
      ID: COUNTS_IDS.CLEARED,
      amount: -25,
      rawDescription: "COUNTS CLEARED",
      isCleared: true,
    }),
    countsRow({
      ID: COUNTS_IDS.TO_CLEAR,
      amount: -10,
      rawDescription: "COUNTS TO CLEAR",
    }),
    countsRow({
      ID: COUNTS_IDS.UNTOUCHED,
      amount: -7.5,
      rawDescription: "COUNTS UNTOUCHED",
    }),
    countsRow({
      ID: COUNTS_IDS.SKIPPED,
      bucket: "duplicate",
      amount: -9.99,
      rawDescription: "BOOKED ALREADY",
      matchedTransaction_ID: COUNTS_IDS.BOOKED,
      duplicateDecision: "skip",
    }),
    countsRow({
      ID: COUNTS_IDS.IMPORTED,
      file_ID: COUNTS_IDS.FILE_TWO,
      bucket: "duplicate",
      amount: -9.99,
      rawDescription: "BOOKED ALREADY",
      matchedTransaction_ID: COUNTS_IDS.BOOKED,
      duplicateDecision: "import",
    }),
    stagedRow({
      ID: COUNTS_IDS.EXCLUDED,
      session_ID: COUNTS_IDS.SESSION,
      file_ID: COUNTS_IDS.FILE_TWO,
      bucket: "excluded",
      sourceRowNumber: 3,
      errorField: "amount",
      errorMessageKey: "ingestion.csv.parseErrorAmount",
      errorValue: "x",
      correctedValue: "x",
      rawLine: ", 2026-10-13, COUNTS BAD, , posted, Debit, x",
    }),
  ],
} as const;

/** An open session holding nothing, so every count must fall back to zero. */
export const EMPTY_SESSION = {
  ID: "c5e00050-0000-4000-8000-000000000005",
  cardInstance_ID: SCOTIA_CARDS.EMPTY.ID,
  state: "open",
  wizardStep: 2,
  showCardColumn: false,
  createdAt: SESSION_OPENED_AT,
  files: [],
  rows: [],
} as const;

/** An open session for the row that names no file. */
export const FILELESS_ROW_SESSION = {
  ID: "c5e00050-0000-4000-8000-000000000006",
  cardInstance_ID: SCOTIA_CARDS.FILELESS.ID,
  state: "open",
  wizardStep: 2,
  showCardColumn: false,
  createdAt: SESSION_OPENED_AT,
  files: [],
  rows: [],
} as const;

/** A staged row that names no file, so it could never be re-read from its line. */
export const FILELESS_ROW = stagedRow({
  ID: "c5e00052-0000-4000-8000-000000000061",
  session_ID: FILELESS_ROW_SESSION.ID,
  sourceRowNumber: 2,
});

/** The first save session's ids. */
export const SAVE_FIRST_IDS = {
  SESSION: "c5e00050-0000-4000-8000-000000000006",
  NOV_FILE: "c5e00051-0000-4000-8000-000000000061",
  DEC_FILE: "c5e00051-0000-4000-8000-000000000062",
  N1: "c5e00052-0000-4000-8000-000000000061",
  N2: "c5e00052-0000-4000-8000-000000000062",
  N3: "c5e00052-0000-4000-8000-000000000063",
  D1: "c5e00052-0000-4000-8000-000000000064",
  D2: "c5e00052-0000-4000-8000-000000000065",
  EXCLUDED: "c5e00052-0000-4000-8000-000000000066",
  BOOKED: "c5e00040-0000-4000-8000-000000000061",
} as const;

/** The transaction both first-session duplicates are matched to. */
export const SAVE_FIRST_BOOKED = {
  ...BOOKED,
  ID: SAVE_FIRST_IDS.BOOKED,
  cardInstance_ID: SCOTIA_CARDS.SAVE_FIRST.ID,
  amount: -5,
  postedAt: "2026-11-20",
  rawDescription: "AMAZON.CA",
} as const;

const saveFirstRow = (overrides: Record<string, unknown> & { ID: string }) =>
  stagedRow({
    session_ID: SAVE_FIRST_IDS.SESSION,
    file_ID: SAVE_FIRST_IDS.NOV_FILE,
    cardInstance_ID: SCOTIA_CARDS.SAVE_FIRST.ID,
    sourceRowNumber: 2,
    ...overrides,
  });

/**
 * Files nov.csv (1 pending skipped) then dec.csv (2); N1 cleared −40.00 Amazon,
 * N2 cleared −10.00 Corner Cafe (created after the session), N3 uncleared, D1
 * Import Anyway −5.00 Amazon, D2 Skip, one Excluded row.
 */
export const SAVE_FIRST_SESSION = {
  ID: SAVE_FIRST_IDS.SESSION,
  cardInstance_ID: SCOTIA_CARDS.SAVE_FIRST.ID,
  state: "open",
  wizardStep: 3,
  showCardColumn: false,
  createdAt: SESSION_OPENED_AT,
  files: [
    {
      ID: SAVE_FIRST_IDS.NOV_FILE,
      fileName: "nov.csv",
      fileContent: scotiaFile([scotiaLine("2026-11-18", "AMAZON.CA", "40.00")]),
      formatConfigName: SCOTIA_FORMAT_NAME,
      parsedRowCount: 4,
      skippedCount: 1,
      createdAt: "2026-11-01T00:00:01.000Z",
    },
    {
      ID: SAVE_FIRST_IDS.DEC_FILE,
      fileName: "dec.csv",
      fileContent: scotiaFile([
        scotiaLine("2026-12-01", "CORNER CAFE", "10.00"),
      ]),
      formatConfigName: SCOTIA_FORMAT_NAME,
      parsedRowCount: 2,
      skippedCount: 2,
      createdAt: "2026-11-01T00:00:02.000Z",
    },
  ],
  rows: [
    saveFirstRow({
      ID: SAVE_FIRST_IDS.N1,
      postedAt: "2026-11-18",
      amount: -40,
      rawDescription: "AMAZON.CA",
      vendor_ID: AMAZON_VENDOR.ID,
      vendorUserSet: true,
      purchaseType_ID: PURCHASE_TYPE_IDS.ELECTRONICS,
      purchaseTypeUserSet: true,
      isCleared: true,
    }),
    saveFirstRow({
      ID: SAVE_FIRST_IDS.N2,
      file_ID: SAVE_FIRST_IDS.DEC_FILE,
      postedAt: "2026-12-01",
      amount: -10,
      rawDescription: "CORNER CAFE",
      vendor_ID: CORNER_CAFE_VENDOR.ID,
      vendorUserSet: true,
      isCleared: true,
    }),
    saveFirstRow({
      ID: SAVE_FIRST_IDS.N3,
      sourceRowNumber: 3,
      postedAt: "2026-11-19",
      amount: -99,
      rawDescription: "NOT CLEARED",
      vendor_ID: UNIMPORTED_NEW_VENDOR.ID,
      vendorUserSet: true,
    }),
    saveFirstRow({
      ID: SAVE_FIRST_IDS.D1,
      sourceRowNumber: 4,
      bucket: "duplicate",
      postedAt: "2026-11-20",
      amount: -5,
      rawDescription: "AMAZON.CA",
      vendor_ID: AMAZON_VENDOR.ID,
      matchedTransaction_ID: SAVE_FIRST_IDS.BOOKED,
      duplicateDecision: "import",
    }),
    saveFirstRow({
      ID: SAVE_FIRST_IDS.D2,
      file_ID: SAVE_FIRST_IDS.DEC_FILE,
      bucket: "duplicate",
      postedAt: "2026-11-20",
      amount: -5,
      rawDescription: "AMAZON.CA",
      vendor_ID: UNIMPORTED_NEW_VENDOR.ID,
      matchedTransaction_ID: SAVE_FIRST_IDS.BOOKED,
      duplicateDecision: "skip",
    }),
    stagedRow({
      ID: SAVE_FIRST_IDS.EXCLUDED,
      session_ID: SAVE_FIRST_IDS.SESSION,
      file_ID: SAVE_FIRST_IDS.DEC_FILE,
      bucket: "excluded",
      sourceRowNumber: 3,
      errorField: "date",
      errorMessageKey: "ingestion.csv.parseErrorDate",
      errorValue: "soon",
      correctedValue: "soon",
      rawLine: ", soon, LATER, , posted, Debit, 1.00",
    }),
  ],
} as const;

/** What saving the first session must book and log. */
export const SAVE_FIRST_EXPECTED = {
  FILE_NAME: "nov.csv, dec.csv",
  TRANSACTION_COUNT: 3,
  TOTAL_AMOUNT: -55,
  SKIPPED_COUNT: 3,
  TOP_VENDOR: "Amazon",
  NEW_VENDORS: ["Corner Cafe"],
  BOOKED_AMOUNTS: [-40, -10, -5],
} as const;

/** The undecided session's ids. */
export const SAVE_UNDECIDED_IDS = {
  SESSION: "c5e00050-0000-4000-8000-000000000007",
  CLEARED: "c5e00052-0000-4000-8000-000000000071",
  UNDECIDED: "c5e00052-0000-4000-8000-000000000072",
  FILE: "c5e00051-0000-4000-8000-000000000007",
} as const;

/** A cleared New row beside one undecided duplicate: only the undecided rule can refuse the save. */
export const SAVE_UNDECIDED_SESSION = {
  ID: SAVE_UNDECIDED_IDS.SESSION,
  cardInstance_ID: SCOTIA_CARDS.SAVE_UNDECIDED.ID,
  state: "open",
  wizardStep: 3,
  showCardColumn: false,
  createdAt: SESSION_OPENED_AT,
  files: [
    {
      ID: SAVE_UNDECIDED_IDS.FILE,
      fileName: "save-undecided.csv",
      fileContent: scotiaFile([
        scotiaLine("2026-11-10", "UNDECIDED CLEARED", "3.00"),
        scotiaLine("2026-11-11", "UNDECIDED DUPLICATE", "4.00"),
      ]),
      formatConfigName: SCOTIA_FORMAT_NAME,
      parsedRowCount: 2,
      skippedCount: 0,
    },
  ],
  rows: [
    stagedRow({
      ID: SAVE_UNDECIDED_IDS.CLEARED,
      session_ID: SAVE_UNDECIDED_IDS.SESSION,
      file_ID: SAVE_UNDECIDED_IDS.FILE,
      cardInstance_ID: SCOTIA_CARDS.SAVE_UNDECIDED.ID,
      sourceRowNumber: 2,
      postedAt: "2026-11-10",
      amount: -3,
      rawDescription: "UNDECIDED CLEARED",
      isCleared: true,
    }),
    stagedRow({
      ID: SAVE_UNDECIDED_IDS.UNDECIDED,
      session_ID: SAVE_UNDECIDED_IDS.SESSION,
      file_ID: SAVE_UNDECIDED_IDS.FILE,
      cardInstance_ID: SCOTIA_CARDS.SAVE_UNDECIDED.ID,
      bucket: "duplicate",
      sourceRowNumber: 3,
      postedAt: "2026-11-11",
      amount: -4,
      rawDescription: "UNDECIDED DUPLICATE",
      duplicateDecision: "undecided",
    }),
  ],
} as const;

/** A session whose only New row is uncleared, so there is nothing to import. */
export const SAVE_NOTHING_CLEARED_SESSION = {
  ID: "c5e00050-0000-4000-8000-000000000008",
  cardInstance_ID: SCOTIA_CARDS.SAVE_NOTHING_CLEARED.ID,
  state: "open",
  wizardStep: 3,
  showCardColumn: false,
  createdAt: SESSION_OPENED_AT,
  files: [
    {
      ID: "c5e00051-0000-4000-8000-000000000008",
      fileName: "save-nothing-cleared.csv",
      fileContent: scotiaFile([
        scotiaLine("2026-11-12", "NOTHING CLEARED", "6.00"),
      ]),
      formatConfigName: SCOTIA_FORMAT_NAME,
      parsedRowCount: 1,
      skippedCount: 0,
    },
  ],
  rows: [
    stagedRow({
      ID: "c5e00052-0000-4000-8000-000000000081",
      session_ID: "c5e00050-0000-4000-8000-000000000008",
      file_ID: "c5e00051-0000-4000-8000-000000000008",
      cardInstance_ID: SCOTIA_CARDS.SAVE_NOTHING_CLEARED.ID,
      sourceRowNumber: 2,
      postedAt: "2026-11-12",
      amount: -6,
      rawDescription: "NOTHING CLEARED",
    }),
  ],
} as const;

/** Every row-action slot, built, by its name. */
export const buildRowActionSlots = (): Record<
  keyof typeof ROW_ACTION_SLOTS,
  RowActionSession
> =>
  Object.fromEntries(
    Object.entries(ROW_ACTION_SLOTS).map(([name, slot]) => [
      name,
      buildRowActionSession(slot),
    ]),
  ) as Record<keyof typeof ROW_ACTION_SLOTS, RowActionSession>;
