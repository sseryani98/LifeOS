// The reference world every CSV import session spec seeds: the cards a session
// is opened against, the vendors and merchant patterns the matcher suggests
// from, and the seeded purchase types and earning categories rows are given.

import {
  AMEX_COBALT,
  AMEX_COBALT_DEC2025_OFFER,
} from "../../../shared/data/cards.js";
import {
  AMEX_NETWORK,
  HIGH_CONFIDENCE,
  RBC_ISSUER,
  SCOTIA_ISSUER,
  SEED_PATTERN_SOURCE,
  VISA_NETWORK,
} from "../../../shared/data/reference.js";

/** A Scotiabank product, so its cards resolve the seeded "Scotiabank CSV Export" format. */
export const SCOTIA_GOLD_MARKET_CARD = {
  ID: "c5e00020-0000-4000-8000-000000000001",
  name: "Scotia Gold Amex (test)",
  issuer_ID: SCOTIA_ISSUER.ID,
  rewardsProgram_ID: null,
  cardNetwork_ID: AMEX_NETWORK.ID,
  programTier_ID: null,
  cardType_code: "credit",
  cardSegment_code: "personal",
  feeStructure: "annual",
  feeAmount: 120,
  status: "active",
} as const;

export const SCOTIA_GOLD_OFFER = {
  ID: "c5e00021-0000-4000-8000-000000000001",
  marketCard_ID: SCOTIA_GOLD_MARKET_CARD.ID,
  name: "Scotia Gold test offer",
  fyf: false,
  isCurrent: true,
} as const;

/** An RBC product: its issuer has no CSV Format Config, so an import must be blocked. */
export const NO_FORMAT_MARKET_CARD = {
  ID: "c5e00020-0000-4000-8000-000000000002",
  name: "RBC Avion Visa (session test)",
  issuer_ID: RBC_ISSUER.ID,
  rewardsProgram_ID: null,
  cardNetwork_ID: VISA_NETWORK.ID,
  programTier_ID: null,
  cardType_code: "credit",
  cardSegment_code: "personal",
  feeStructure: "annual",
  feeAmount: 0,
  status: "active",
} as const;

export const NO_FORMAT_OFFER = {
  ID: "c5e00021-0000-4000-8000-000000000002",
  marketCard_ID: NO_FORMAT_MARKET_CARD.ID,
  name: "RBC session test offer",
  fyf: false,
  isCurrent: true,
} as const;

/** The columns every Scotiabank card instance shares. */
const SCOTIA_CARD = {
  marketCard_ID: SCOTIA_GOLD_MARKET_CARD.ID,
  offer_ID: SCOTIA_GOLD_OFFER.ID,
  parentCardInstance_ID: null,
  lifecycleState: "active",
  cardholderName: "Sandro Seryani",
} as const;

/** The card's ciphertext columns, which no reader of the transaction service may receive. */
export const CARD_ENCRYPTED_FIELDS = [
  "cardNumberEnc",
  "cvvFrontEnc",
  "cvvBackEnc",
  "expiryDateEnc",
] as const;

/** The columns every Amex Cobalt card instance shares. */
const AMEX_CARD = {
  marketCard_ID: AMEX_COBALT.ID,
  offer_ID: AMEX_COBALT_DEC2025_OFFER.ID,
  parentCardInstance_ID: null,
  lifecycleState: "active",
} as const;

/**
 * One Scotiabank card per storyline: a session is one per card and dedup is
 * keyed on the card, so no spec can see another spec's session or rows.
 */
export const SCOTIA_CARDS = {
  START: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000001" },
  TWO_FILES: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000002" },
  REFUSED: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000003" },
  OPEN_A: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000004" },
  NONE_B: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000005" },
  HAPPY_PATH: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000006" },
  DEDUP: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000007" },
  WITH_SUPP: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000008" },
  REEVALUATE: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000009" },
  SAVE_FIRST: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-00000000000a" },
  SAVE_UNDECIDED: {
    ...SCOTIA_CARD,
    ID: "c5e00023-0000-4000-8000-00000000000b",
  },
  SAVE_NOTHING_CLEARED: {
    ...SCOTIA_CARD,
    ID: "c5e00023-0000-4000-8000-00000000000c",
  },
  SAVED_ALREADY: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-00000000000d" },
  REUPLOAD: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-00000000000e" },
  COUNTS: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-00000000000f" },
  EMPTY: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000010" },
  EMPTY_UPLOAD: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000011" },
  GARBAGE_UPLOAD: {
    ...SCOTIA_CARD,
    ID: "c5e00023-0000-4000-8000-000000000012",
  },
  NOTHING_TOGETHER: {
    ...SCOTIA_CARD,
    ID: "c5e00023-0000-4000-8000-000000000013",
  },
  EMPTY_BESIDE_ROWS: {
    ...SCOTIA_CARD,
    ID: "c5e00023-0000-4000-8000-000000000014",
  },
  DEEP_PATCH: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000015" },
  FILELESS: { ...SCOTIA_CARD, ID: "c5e00023-0000-4000-8000-000000000016" },
} as const;

/** A supplementary card under SCOTIA_CARDS.WITH_SUPP; Scotiabank's format has no cardmember column. */
export const SCOTIA_SUPP_CARD = {
  ...SCOTIA_CARD,
  ID: "c5e00023-0000-4000-8000-0000000000a1",
  parentCardInstance_ID: SCOTIA_CARDS.WITH_SUPP.ID,
  cardholderName: "Supplementary One",
} as const;

/** A supplementary card under the re-evaluation card, so a row's card can be moved between the two. */
export const REEVALUATE_SUPP_CARD = {
  ...SCOTIA_CARD,
  ID: "c5e00023-0000-4000-8000-0000000000a2",
  parentCardInstance_ID: SCOTIA_CARDS.REEVALUATE.ID,
  cardholderName: "Supplementary One",
} as const;

/** The Amex Cobalt primary whose export names three cardmembers. */
export const AMEX_MAIN_CARD = {
  ...AMEX_CARD,
  ID: "c5e00023-0000-4000-8000-0000000000b1",
  cardholderName: "Sandro Seryani",
} as const;

export const AMEX_SUPP_ONE_CARD = {
  ...AMEX_CARD,
  ID: "c5e00023-0000-4000-8000-0000000000b2",
  parentCardInstance_ID: AMEX_MAIN_CARD.ID,
  cardholderName: "Supplementary One",
} as const;

export const AMEX_SUPP_TWO_CARD = {
  ...AMEX_CARD,
  ID: "c5e00023-0000-4000-8000-0000000000b3",
  parentCardInstance_ID: AMEX_MAIN_CARD.ID,
  cardholderName: "Supplementary Two",
} as const;

/** An Amex Cobalt with no supplementary card: the cardmember column alone does not show the Card column. */
export const AMEX_SOLO_CARD = {
  ...AMEX_CARD,
  ID: "c5e00023-0000-4000-8000-0000000000b4",
  cardholderName: "Sandro Seryani",
} as const;

/** A card whose issuer has no CSV Format Config. */
export const NO_FORMAT_CARD = {
  ID: "c5e00023-0000-4000-8000-0000000000c1",
  marketCard_ID: NO_FORMAT_MARKET_CARD.ID,
  offer_ID: NO_FORMAT_OFFER.ID,
  parentCardInstance_ID: null,
  lifecycleState: "active",
  cardholderName: "Sandro Seryani",
} as const;

/** Every card instance the world seeds; primaries ahead of their supplementary cards. */
export const SESSION_WORLD_CARDS = [
  ...Object.values(SCOTIA_CARDS),
  SCOTIA_SUPP_CARD,
  REEVALUATE_SUPP_CARD,
  AMEX_MAIN_CARD,
  AMEX_SUPP_ONE_CARD,
  AMEX_SUPP_TWO_CARD,
  AMEX_SOLO_CARD,
  NO_FORMAT_CARD,
];

/** When every staged session in these specs was opened; vendors created at or after it are new. */
export const SESSION_OPENED_AT = "2026-11-01T00:00:00.000Z";

/** Vendors that existed before any session was opened. */
export const OLD_VENDOR_CREATED_AT = "2026-01-01T00:00:00.000Z";

export const AMAZON_VENDOR = {
  ID: "c5e00030-0000-4000-8000-000000000001",
  name: "Amazon",
  createdAt: OLD_VENDOR_CREATED_AT,
} as const;

export const NETFLIX_VENDOR = {
  ID: "c5e00030-0000-4000-8000-000000000002",
  name: "Netflix",
  createdAt: OLD_VENDOR_CREATED_AT,
} as const;

export const AUDIBLE_VENDOR = {
  ID: "c5e00030-0000-4000-8000-000000000003",
  name: "Audible",
  createdAt: OLD_VENDOR_CREATED_AT,
} as const;

export const CINEPLEX_VENDOR = {
  ID: "c5e00030-0000-4000-8000-000000000004",
  name: "Cineplex",
  createdAt: OLD_VENDOR_CREATED_AT,
} as const;

/** Created on the fly during the review, after the session opened. */
export const CORNER_CAFE_VENDOR = {
  ID: "c5e00030-0000-4000-8000-000000000005",
  name: "Corner Cafe",
  createdAt: "2026-11-05T00:00:00.000Z",
} as const;

/** Also created during the review, but only ever assigned to a row that is not imported. */
export const UNIMPORTED_NEW_VENDOR = {
  ID: "c5e00030-0000-4000-8000-000000000006",
  name: "Pop-up Market",
  createdAt: "2026-11-06T00:00:00.000Z",
} as const;

export const SESSION_WORLD_VENDORS = [
  AMAZON_VENDOR,
  NETFLIX_VENDOR,
  AUDIBLE_VENDOR,
  CINEPLEX_VENDOR,
  CORNER_CAFE_VENDOR,
  UNIMPORTED_NEW_VENDOR,
];

/** "NETFLIX…" descriptions suggest Netflix; "NETFLX" does not start with it. */
export const NETFLIX_PATTERN = {
  ID: "c5e00031-0000-4000-8000-000000000001",
  vendor_ID: NETFLIX_VENDOR.ID,
  pattern: "NETFLIX",
  matchType: "starts_with",
  patternSource_ID: SEED_PATTERN_SOURCE.ID,
  confidenceLevel_ID: HIGH_CONFIDENCE.ID,
  isActive: true,
} as const;

/** Seeded purchase types (db/data) rows are categorized with. */
export const PURCHASE_TYPE_IDS = {
  ELECTRONICS: "a1b2c3d4-000d-4000-8000-10000000000a",
  GIFTS: "a1b2c3d4-000d-4000-8000-10000000001d",
  EVENTS: "a1b2c3d4-000d-4000-8000-10000000001a",
} as const;

/** Seeded earning categories (db/data) rows are categorized with. */
export const EARNING_CATEGORY_IDS = {
  EVERYTHING_ELSE: "a1b2c3d4-000c-4000-8000-00000000000e",
  ENTERTAINMENT: "a1b2c3d4-000c-4000-8000-000000000009",
  STREAMING: "a1b2c3d4-000c-4000-8000-000000000006",
} as const;

/** The seeded Scotiabank format's name, which a session file records. */
export const SCOTIA_FORMAT_NAME = "Scotiabank CSV Export";

/** The categorization the user gives the first Cineplex row of the happy path. */
export const CINEPLEX_VALUES = {
  vendor_ID: CINEPLEX_VENDOR.ID,
  purchaseType_ID: PURCHASE_TYPE_IDS.EVENTS,
  earningCategory_ID: EARNING_CATEGORY_IDS.ENTERTAINMENT,
} as const;

/** The row-action session's R1 categorization, which every propagation and apply copies. */
export const R1_VALUES = {
  vendor_ID: AMAZON_VENDOR.ID,
  purchaseType_ID: PURCHASE_TYPE_IDS.ELECTRONICS,
  earningCategory_ID: EARNING_CATEGORY_IDS.EVERYTHING_ELSE,
} as const;

/** All three user-set flags raised, as a fill or an apply leaves them. */
export const ALL_FLAGS_SET = {
  vendorUserSet: true,
  purchaseTypeUserSet: true,
  earningCategoryUserSet: true,
} as const;

/** All three user-set flags down, as a fresh or reverted row holds them. */
export const NO_FLAGS_SET = {
  vendorUserSet: false,
  purchaseTypeUserSet: false,
  earningCategoryUserSet: false,
} as const;

/** No categorization value at all. */
export const NO_VALUES = {
  vendor_ID: null,
  purchaseType_ID: null,
  earningCategory_ID: null,
} as const;
