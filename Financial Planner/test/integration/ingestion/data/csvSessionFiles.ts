// The CSV exports the session specs upload, in the seeded Scotiabank and Amex
// formats, plus the transactions already booked that a row must match.
// Scotiabank amounts are positive for a charge, so each books negative.

import {
  AMEX_SUPP_ONE_CARD,
  AMEX_MAIN_CARD,
  AMEX_SUPP_TWO_CARD,
  SCOTIA_CARDS,
} from "./csvSessionWorld.js";

/** The Scotiabank export's header line. */
const SCOTIA_HEADER =
  "Filter,Date,Description,Sub-description,Status,Type of Transaction,Amount";

/**
 * Builds one Scotiabank export line.
 * @param date The Date cell.
 * @param description The Description cell.
 * @param amount The Amount cell, positive for a charge.
 * @param status The Status cell; anything but "posted" is skipped as pending.
 * @returns The quoted CSV line.
 */
export const scotiaLine = (
  date: string,
  description: string,
  amount: string,
  status = "posted",
): string => `"","${date}","${description}","","${status}","Debit","${amount}"`;

/** A Scotiabank export: header, then the given lines. */
export const scotiaFile = (lines: string[]): string =>
  [SCOTIA_HEADER, ...lines].join("\n");

/** Four data rows and one pending row: a pattern match, a booked duplicate, a plain row, a bad date. */
export const START_FILE = {
  fileName: "scotia-october.csv",
  fileContent: scotiaFile([
    scotiaLine("2026-10-03", "NETFLIX.COM 866-579-7172", "16.99"),
    scotiaLine("2026-10-05", "LOBLAWS #1234", "82.40"),
    scotiaLine("2026-10-07", "SHELL C02345", "45.10"),
    scotiaLine("not-a-date", "BROKEN ROW", "9.99"),
    scotiaLine("2026-10-09", "PENDING CHARGE", "10.00", "pending"),
  ]),
} as const;

/** What START_FILE's rows must become once staged. */
export const START_FILE_EXPECTED = {
  PATTERN_ROW: "NETFLIX.COM 866-579-7172",
  DUPLICATE_ROW: "LOBLAWS #1234",
  PLAIN_ROW: "SHELL C02345",
  PATTERN_ROW_LINE: 2,
  EXCLUDED_ROW_LINE: 5,
  BAD_DATE: "not-a-date",
  EXCLUDED_RAW_LINE: ", not-a-date, BROKEN ROW, , posted, Debit, 9.99",
  PARSE_ERROR_DATE_KEY: "ingestion.csv.parseErrorDate",
} as const;

/** START_FILE's second row, already booked on the start card. */
export const START_BOOKED_TRANSACTION = {
  ID: "c5e00040-0000-4000-8000-000000000001",
  cardInstance_ID: SCOTIA_CARDS.START.ID,
  source: "csv",
  amount: -82.4,
  postedAt: "2026-10-05",
  rawDescription: "LOBLAWS #1234",
  categorizationStatus: "uncategorized",
  isExcluded: false,
} as const;

/** Two exports uploaded together: one data row each, and three pending rows between them. */
export const TWO_FILES = [
  {
    fileName: "scotia-january.csv",
    fileContent: scotiaFile([
      scotiaLine("2026-01-10", "FILE ONE ROW", "5.00"),
      scotiaLine("2026-01-11", "FILE ONE PENDING", "1.00", "pending"),
    ]),
  },
  {
    fileName: "scotia-february.csv",
    fileContent: scotiaFile([
      scotiaLine("2026-02-10", "FILE TWO ROW", "6.00"),
      scotiaLine("2026-02-11", "FILE TWO PENDING A", "1.00", "pending"),
      scotiaLine("2026-02-12", "FILE TWO PENDING B", "1.00", "pending"),
    ]),
  },
] as const;

/** A small export for the cards that are refused or reopened. */
export const SMALL_FILE = {
  fileName: "scotia-small.csv",
  fileContent: scotiaFile([scotiaLine("2026-10-20", "SMALL FILE ROW", "3.00")]),
} as const;

/** A file with no content at all, as an emptied export uploads. */
export const EMPTY_UPLOAD_FILE = {
  fileName: "scotia-empty.csv",
  fileContent: "",
} as const;

/** A CSV in no bank's format: none of its lines reads as a Scotiabank row. */
export const GARBAGE_UPLOAD_FILE = {
  fileName: "not-a-statement.csv",
  fileContent: "foo,bar\n1,2",
} as const;

/** Twenty posted charges, none booked; the two Cineplex rows share a description. */
export const HAPPY_PATH_ROWS = [
  ["2026-09-01", "CINEPLEX #7115", "27.67"],
  ["2026-09-02", "TIM HORTONS #0412", "4.25"],
  ["2026-09-03", "LOBLAWS #1001", "63.10"],
  ["2026-09-04", "SHELL C01001", "52.00"],
  ["2026-09-05", "UBER TRIP", "18.40"],
  ["2026-09-06", "CINEPLEX #7115", "31.20"],
  ["2026-09-07", "INDIGO BOOKS", "24.99"],
  ["2026-09-08", "SHOPPERS DRUG MART", "14.35"],
  ["2026-09-09", "METRO #220", "41.80"],
  ["2026-09-10", "PRESTO RELOAD", "20.00"],
  ["2026-09-11", "SPOTIFY P1234", "11.99"],
  ["2026-09-12", "BEST BUY #9", "129.99"],
  ["2026-09-13", "STARBUCKS #88", "6.75"],
  ["2026-09-14", "PETRO-CANADA", "48.60"],
  ["2026-09-15", "WINNERS #55", "39.99"],
  ["2026-09-16", "CANADIAN TIRE #12", "22.49"],
  ["2026-09-17", "LCBO #301", "35.15"],
  ["2026-09-18", "DOLLARAMA #77", "8.50"],
  ["2026-09-19", "HOME DEPOT #7001", "74.32"],
  ["2026-09-20", "SUSHI SHOP", "19.90"],
] as const;

export const HAPPY_PATH_FILE = {
  fileName: "scotia-gold-september.csv",
  fileContent: scotiaFile(
    HAPPY_PATH_ROWS.map(([date, description, amount]) =>
      scotiaLine(date, description, amount),
    ),
  ),
} as const;

/** The happy path's description the user categorizes first, and the sum it imports. */
export const HAPPY_PATH_EXPECTED = {
  ROW_COUNT: 20,
  SHARED_DESCRIPTION: "CINEPLEX #7115",
  TOTAL_AMOUNT: -695.44,
} as const;

/** Fifteen posted charges; the first five are already booked on the dedup card. */
export const DEDUP_ROWS = Array.from({ length: 15 }, (_unused, index) => {
  const day = String(index + 1).padStart(2, "0");
  return [`2026-08-${day}`, `MERCHANT ${day}`, `${index + 10}.00`] as const;
});

export const DEDUP_FILE = {
  fileName: "scotia-august.csv",
  fileContent: scotiaFile(
    DEDUP_ROWS.map(([date, description, amount]) =>
      scotiaLine(date, description, amount),
    ),
  ),
} as const;

/** DEDUP_FILE's first five rows, booked: description, date, amount and card all equal. */
export const DEDUP_BOOKED_TRANSACTIONS = DEDUP_ROWS.slice(0, 5).map(
  ([date, description, amount], index) => ({
    ID: `c5e00040-0000-4000-8000-0000000000d${index}`,
    cardInstance_ID: SCOTIA_CARDS.DEDUP.ID,
    source: "csv",
    amount: -Number(amount),
    postedAt: date,
    rawDescription: description,
    categorizationStatus: "uncategorized",
    isExcluded: false,
  }),
);

/** An Amex export: eleven preamble lines, a header, then one charge per cardmember. */
export const AMEX_FAMILY_FILE = {
  fileName: "amex-cobalt-february.csv",
  fileContent: [
    ...Array.from({ length: 11 }, () => ""),
    "Date,Date Processed,Description,Cardmember,Amount,Foreign Spend Amount,Commission,Exchange Rate,Merchant,Merchant Address,Additional Information",
    "14 Feb. 2026,14 Feb. 2026,PARK HYATT TORONTO,SANDRO SERYANI,$406.69,,,,,,PARK HYATT TORONTO",
    "11 Feb. 2026,11 Feb. 2026,UBER EATS,SUPPLEMENTARY ONE,$49.79,,,,,,UBER EATS",
    "01 Feb. 2026,01 Feb. 2026,TESLA MOTORS,SUPPLEMENTARY TWO,$11.73,,,,,,TESLA MOTORS",
  ].join("\n"),
} as const;

/** Which card each cardmember's charge must land on. */
export const AMEX_FAMILY_ATTRIBUTION = {
  "PARK HYATT TORONTO": AMEX_MAIN_CARD.ID,
  "UBER EATS": AMEX_SUPP_ONE_CARD.ID,
  "TESLA MOTORS": AMEX_SUPP_TWO_CARD.ID,
} as const;

/** The cards an Amex Cobalt row may be attributed to: the primary and its two supplementary cards. */
export const AMEX_FAMILY_CARD_IDS = [
  AMEX_MAIN_CARD.ID,
  AMEX_SUPP_ONE_CARD.ID,
  AMEX_SUPP_TWO_CARD.ID,
] as const;

/** An Amex export holding only the primary cardholder's charge. */
export const AMEX_SOLO_FILE = {
  fileName: "amex-solo.csv",
  fileContent: [
    ...Array.from({ length: 11 }, () => ""),
    "Date,Date Processed,Description,Cardmember,Amount,Foreign Spend Amount,Commission,Exchange Rate,Merchant,Merchant Address,Additional Information",
    "14 Feb. 2026,14 Feb. 2026,PARK HYATT TORONTO,SANDRO SERYANI,$406.69,,,,,,PARK HYATT TORONTO",
  ].join("\n"),
} as const;

/** An export uploaded, saved, then uploaded again, as overlapping monthly exports are. */
export const REUPLOAD_FILE = {
  fileName: "scotia-overlap.csv",
  fileContent: scotiaFile([
    scotiaLine("2026-07-01", "OVERLAP ROW ONE", "12.00"),
    scotiaLine("2026-07-02", "OVERLAP ROW TWO", "13.00"),
  ]),
} as const;
