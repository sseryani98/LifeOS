// Edits staged rows over OData against SQLite: which elements a PATCH may write
// on which row, the user-set flags a write raises, and the dedup and
// categorization re-run an edit of date, amount, description or card triggers.

import cds from "@sap/cds";

import {
  REEVALUATE_BOOKED,
  REEVALUATE_IDS,
  REEVALUATE_SESSION,
} from "../data/csvSessionSeeds.js";
import {
  CINEPLEX_VENDOR,
  EARNING_CATEGORY_IDS,
  NETFLIX_VENDOR,
  PURCHASE_TYPE_IDS,
  REEVALUATE_SUPP_CARD,
  SCOTIA_CARDS,
  SCOTIA_SUPP_CARD,
} from "../data/csvSessionWorld.js";
import {
  bindTransactionService,
  buildSessionApi,
  readStoredRow,
  seedBookedTransactions,
  seedSessionWorld,
  seedSessions,
} from "../support/csvSession.js";

const http = cds.test("serve", "--with-mocks", "--in-memory");
const api = buildSessionApi(http);

/** The booked charge's description, which the misspelt rows are corrected to. */
const NETFLIX_DESCRIPTION = REEVALUATE_BOOKED.rawDescription;

beforeAll(async () => {
  await bindTransactionService();
  await seedSessionWorld();
  await seedBookedTransactions([REEVALUATE_BOOKED]);
  await seedSessions([REEVALUATE_SESSION]);
});

describe("re-evaluating an edited row", () => {
  /** A corrected description can reveal a charge already booked; left in New it would be imported a second time. */
  it("moves a row whose edit matches a booked charge to the duplicates and re-suggests its vendor", async () => {
    const patched = await api.patchRow(REEVALUATE_IDS.R, {
      rawDescription: NETFLIX_DESCRIPTION,
    });

    expect(patched.status).toBe(200);
    expect(await readStoredRow(REEVALUATE_IDS.R)).toMatchObject({
      bucket: "duplicate",
      matchedTransaction_ID: REEVALUATE_BOOKED.ID,
      duplicateDecision: "undecided",
      vendor_ID: NETFLIX_VENDOR.ID,
      suggestedVendor_ID: NETFLIX_VENDOR.ID,
    });
  });

  /** Re-evaluation replaces only what the matcher put there; overwriting a value the user chose would undo their work behind their back. */
  it("keeps an unmatched row in New, takes the new suggestion and keeps the value the user set", async () => {
    await api.patchRow(REEVALUATE_IDS.S, {
      rawDescription: NETFLIX_DESCRIPTION,
    });

    expect(await readStoredRow(REEVALUATE_IDS.S)).toMatchObject({
      bucket: "new",
      matchedTransaction_ID: null,
      vendor_ID: NETFLIX_VENDOR.ID,
      vendorUserSet: false,
      purchaseType_ID: PURCHASE_TYPE_IDS.GIFTS,
      purchaseTypeUserSet: true,
    });
  });

  /** The common flow is pick a vendor, then fix the description; re-evaluation replacing that vendor or category would book the matcher's guess instead. */
  it("keeps a vendor and an earning category the user set when the edit brings a new suggestion", async () => {
    await api.patchRow(REEVALUATE_IDS.USER_CATEGORIZED, {
      rawDescription: NETFLIX_DESCRIPTION,
    });

    expect(await readStoredRow(REEVALUATE_IDS.USER_CATEGORIZED)).toMatchObject({
      bucket: "new",
      suggestedVendor_ID: NETFLIX_VENDOR.ID,
      vendor_ID: CINEPLEX_VENDOR.ID,
      vendorUserSet: true,
      earningCategory_ID: EARNING_CATEGORY_IDS.ENTERTAINMENT,
      earningCategoryUserSet: true,
    });
  });

  /** A suggestion that no longer applies must go; keeping it would import the charge under a vendor its new description no longer names. */
  it("empties a suggested value when the edited row matches no pattern", async () => {
    await api.patchRow(REEVALUATE_IDS.SUGGESTED, {
      rawDescription: "CORNER SHOP 44",
    });

    expect(await readStoredRow(REEVALUATE_IDS.SUGGESTED)).toMatchObject({
      bucket: "new",
      vendor_ID: null,
      suggestedVendor_ID: null,
    });
  });

  /** The natural key includes the card, so moving a row onto the card that holds the booked charge makes it a duplicate there. */
  it("re-runs dedup when the row's card changes", async () => {
    await api.patchRow(REEVALUATE_IDS.ON_SUPP, {
      cardInstance_ID: SCOTIA_CARDS.REEVALUATE.ID,
    });

    expect(await readStoredRow(REEVALUATE_IDS.ON_SUPP)).toMatchObject({
      bucket: "duplicate",
      matchedTransaction_ID: REEVALUATE_BOOKED.ID,
      cardInstance_ID: SCOTIA_CARDS.REEVALUATE.ID,
    });
  });

  /** A mistyped amount fixed to equal a booked charge must leave New; otherwise the save books that charge a second time. */
  it("re-runs dedup when the row's amount changes", async () => {
    const patched = await api.patchRow(REEVALUATE_IDS.WRONG_AMOUNT, {
      amount: REEVALUATE_BOOKED.amount,
    });

    expect(patched.status).toBe(200);
    expect(await readStoredRow(REEVALUATE_IDS.WRONG_AMOUNT)).toMatchObject({
      bucket: "duplicate",
      matchedTransaction_ID: REEVALUATE_BOOKED.ID,
    });
  });

  /** A corrected date can land on a booked charge's day; left in New the charge is imported twice. */
  it("re-runs dedup when the row's date changes", async () => {
    const patched = await api.patchRow(REEVALUATE_IDS.WRONG_DATE, {
      postedAt: REEVALUATE_BOOKED.postedAt,
    });

    expect(patched.status).toBe(200);
    expect(await readStoredRow(REEVALUATE_IDS.WRONG_DATE)).toMatchObject({
      bucket: "duplicate",
      matchedTransaction_ID: REEVALUATE_BOOKED.ID,
    });
  });
});

describe("what a PATCH may write", () => {
  /** The flag is what protects a choice from re-evaluation; a write that leaves it unset is silently overwritten by the next edit. */
  it("marks each categorization value the user writes as set by the user", async () => {
    await api.patchRow(REEVALUATE_IDS.FLAGS, { vendor_ID: CINEPLEX_VENDOR.ID });
    const afterVendor = await readStoredRow(REEVALUATE_IDS.FLAGS);
    await api.patchRow(REEVALUATE_IDS.FLAGS, {
      purchaseType_ID: PURCHASE_TYPE_IDS.EVENTS,
    });
    const afterPurchaseType = await readStoredRow(REEVALUATE_IDS.FLAGS);
    await api.patchRow(REEVALUATE_IDS.FLAGS, {
      earningCategory_ID: EARNING_CATEGORY_IDS.ENTERTAINMENT,
    });

    const afterAll = await readStoredRow(REEVALUATE_IDS.FLAGS);

    expect(afterVendor).toMatchObject({
      vendorUserSet: true,
      purchaseTypeUserSet: false,
      earningCategoryUserSet: false,
    });
    expect(afterPurchaseType).toMatchObject({
      purchaseTypeUserSet: true,
      earningCategoryUserSet: false,
    });
    expect(afterAll).toMatchObject({
      vendor_ID: CINEPLEX_VENDOR.ID,
      purchaseType_ID: PURCHASE_TYPE_IDS.EVENTS,
      earningCategory_ID: EARNING_CATEGORY_IDS.ENTERTAINMENT,
      earningCategoryUserSet: true,
    });
  });

  /** A batched edit carries the value and the description together; re-evaluating before raising the flag would replace the vendor the user just typed. */
  it("keeps a vendor written in the same PATCH as a re-evaluated description", async () => {
    await api.patchRow(REEVALUATE_IDS.BATCHED, {
      vendor_ID: CINEPLEX_VENDOR.ID,
      rawDescription: NETFLIX_DESCRIPTION,
    });

    expect(await readStoredRow(REEVALUATE_IDS.BATCHED)).toMatchObject({
      vendor_ID: CINEPLEX_VENDOR.ID,
      vendorUserSet: true,
      suggestedVendor_ID: NETFLIX_VENDOR.ID,
    });
  });

  /** A New row without a date, amount, description or card cannot become a transaction, so each is refused with its own message and nothing is written. */
  it("refuses an empty date, amount, description or card, each with its own key", async () => {
    const outcomes = [
      await api.patchRow(REEVALUATE_IDS.NULLS, { postedAt: null }),
      await api.patchRow(REEVALUATE_IDS.NULLS, { amount: null }),
      await api.patchRow(REEVALUATE_IDS.NULLS, { rawDescription: null }),
      await api.patchRow(REEVALUATE_IDS.NULLS, { cardInstance_ID: null }),
    ];

    expect(outcomes.map(outcome => outcome.status)).toEqual([
      400, 400, 400, 400,
    ]);
    expect(outcomes.map(outcome => outcome.code)).toEqual([
      "csv.rowDateRequired",
      "csv.rowAmountInvalid",
      "csv.rowDescriptionRequired",
      "csv.rowCardRequired",
    ]);
    expect(await readStoredRow(REEVALUATE_IDS.NULLS)).toMatchObject({
      postedAt: "2026-11-01",
      amount: -16.99,
      rawDescription: "NULLS ROW",
      cardInstance_ID: SCOTIA_CARDS.REEVALUATE.ID,
    });
  });

  /** A row booked to another family's card, primary or supplementary, misstates that card's spend and escapes this import's dedup scope. */
  it("refuses a card outside the session's attribution cards and leaves the row unchanged", async () => {
    const outcomes = [
      await api.patchRow(REEVALUATE_IDS.FOREIGN_CARD, {
        cardInstance_ID: SCOTIA_CARDS.START.ID,
      }),
      await api.patchRow(REEVALUATE_IDS.FOREIGN_CARD, {
        cardInstance_ID: SCOTIA_SUPP_CARD.ID,
      }),
    ];

    expect(outcomes.map(outcome => outcome.status)).toEqual([400, 400]);
    expect(outcomes.map(outcome => outcome.code)).toEqual([
      "csv.rowCardNotAttributable",
      "csv.rowCardNotAttributable",
    ]);
    expect(await readStoredRow(REEVALUATE_IDS.FOREIGN_CARD)).toMatchObject({
      bucket: "new",
      cardInstance_ID: SCOTIA_CARDS.REEVALUATE.ID,
    });
  });

  /** The session's supplementary card is a choice the Card column offers, so moving a row onto it must still be stored. */
  it("stores a move onto the session's supplementary card", async () => {
    const patched = await api.patchRow(REEVALUATE_IDS.FOREIGN_CARD, {
      cardInstance_ID: REEVALUATE_SUPP_CARD.ID,
    });

    expect(patched.status).toBe(200);
    expect(
      (await readStoredRow(REEVALUATE_IDS.FOREIGN_CARD))?.cardInstance_ID,
    ).toBe(REEVALUATE_SUPP_CARD.ID);
  });

  /** A cleared row is confirmed for import; editing it would import something other than what the user confirmed. */
  it("refuses an edit of a cleared row", async () => {
    const refused = await api.patchRow(REEVALUATE_IDS.CLEARED, { amount: -1 });

    expect(refused.status).toBe(409);
    expect(refused.code).toBe("ingestion.csv.rowNotEditable");
    expect((await readStoredRow(REEVALUATE_IDS.CLEARED))?.amount).toBe(-16.99);
  });

  /** A duplicate is decided, not edited, and an Excluded row is fixed only through its corrected value; any other write bypasses the review. */
  it("refuses a field edit on a duplicate or an Excluded row, and a correction on a New row", async () => {
    const outcomes = [
      await api.patchRow(REEVALUATE_IDS.DUPLICATE, { amount: -2 }),
      await api.patchRow(REEVALUATE_IDS.EXCLUDED, {
        vendor_ID: NETFLIX_VENDOR.ID,
      }),
      await api.patchRow(REEVALUATE_IDS.NEW_FOR_CORRECTION, {
        correctedValue: "2026-11-09",
      }),
    ];

    for (const refused of outcomes) {
      expect(refused.status).toBe(409);
      expect(refused.code).toBe("ingestion.csv.rowNotEditable");
    }
    expect((await readStoredRow(REEVALUATE_IDS.DUPLICATE))?.amount).toBe(
      -16.99,
    );
    expect(
      (await readStoredRow(REEVALUATE_IDS.EXCLUDED))?.vendor_ID,
    ).toBeNull();
  });

  /** The corrected value is what Move to New re-reads the line with, so it must be storable on the Excluded row. */
  it("stores a correction on an Excluded row", async () => {
    const patched = await api.patchRow(REEVALUATE_IDS.EXCLUDED, {
      correctedValue: "2026-11-08",
    });

    expect(patched.status).toBe(200);
    expect((await readStoredRow(REEVALUATE_IDS.EXCLUDED))?.correctedValue).toBe(
      "2026-11-08",
    );
  });

  /** Clearing, bucketing and deciding have actions with their own rules; writing them by PATCH would skip propagation and the save's checks. */
  it("refuses a write to an element outside the editable set", async () => {
    const refused = await api.patchRow(REEVALUATE_IDS.NOT_WRITABLE, {
      isCleared: true,
    });

    expect(refused.status).toBe(409);
    expect(refused.code).toBe("ingestion.csv.rowNotEditable");
    expect((await readStoredRow(REEVALUATE_IDS.NOT_WRITABLE))?.isCleared).toBe(
      false,
    );
  });
});
