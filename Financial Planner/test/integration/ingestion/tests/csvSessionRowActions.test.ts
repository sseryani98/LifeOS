// Drives the staging-row actions over OData against SQLite: apply to selected,
// clear with its propagation and undo, clear all matching, the duplicate
// decisions and Move to New. Each spec owns a staged session on its own card.

import cds from "@sap/cds";

import {
  ROW_ACTION_EXCLUDED_LINE,
  ROW_ACTION_NEW_ROWS,
  ROW_ACTION_SLOTS,
  buildCorrectedLineBooking,
  buildRowActionSlots,
} from "../data/csvSessionSeeds.js";
import {
  ALL_FLAGS_SET,
  AMAZON_VENDOR,
  AUDIBLE_VENDOR,
  EARNING_CATEGORY_IDS,
  NO_FLAGS_SET,
  NO_VALUES,
  PURCHASE_TYPE_IDS,
  R1_VALUES,
} from "../data/csvSessionWorld.js";
import {
  bindTransactionService,
  buildSessionApi,
  readStoredRow,
  readStoredRows,
  seedBookedTransactions,
  seedRowActionSlot,
  seedSessionWorld,
} from "../support/csvSession.js";

const http = cds.test("serve", "--with-mocks", "--in-memory");
const api = buildSessionApi(http);

const SLOTS = buildRowActionSlots();

beforeAll(async () => {
  await bindTransactionService();
  await seedSessionWorld();
  for (const slot of Object.values(SLOTS)) {
    await seedRowActionSlot(slot);
  }
});

describe("the review's row actions in order", () => {
  /** The review chains these actions on one statement's rows; each must leave the next one the state it expects, or the review stalls part way. */
  it("applies, clears, undoes, clears all matching, decides a duplicate and corrects an excluded row", async () => {
    const { ids, card } = SLOTS.STORYLINE;

    await api.applyCategorization(ids.R1, [ids.R5]);
    const afterApply = await readStoredRow(ids.R5);
    const emptyApply = await api.applyCategorization(ids.R1, []);
    await api.rowAction(ids.R1, "clear");
    const afterClear = await readStoredRows([ids.R1, ids.R2, ids.R3, ids.R4]);
    await api.patchRow(ids.R2, {
      earningCategory_ID: EARNING_CATEGORY_IDS.STREAMING,
    });
    await api.rowAction(ids.R1, "undoClear");
    const afterUndo = await readStoredRows([ids.R1, ids.R2, ids.R3]);
    await api.rowAction(ids.R4, "clearMatching");
    const afterMatching = await readStoredRows([
      ids.R1,
      ids.R2,
      ids.R3,
      ids.R4,
    ]);
    await api.rowAction(ids.D1, "skip");
    const afterSkip = await readStoredRow(ids.D1);
    await api.rowAction(ids.D1, "importAnyway");
    const afterImport = await readStoredRow(ids.D1);
    await api.rowAction(ids.D1, "moveToNew");
    const afterMove = await readStoredRow(ids.D1);
    await api.patchRow(ids.X1, { correctedValue: "not a date" });
    const badCorrection = await api.rowAction(ids.X1, "moveToNew");
    const stillExcluded = await readStoredRow(ids.X1);
    await api.patchRow(ids.X1, {
      correctedValue: ROW_ACTION_EXCLUDED_LINE.CORRECTED_DATE,
    });
    await api.rowAction(ids.X1, "moveToNew");
    const corrected = await readStoredRow(ids.X1);
    const clearOnDuplicate = await api.rowAction(
      SLOTS.CLEAR_NEIGHBOUR.ids.D1,
      "clear",
    );

    expect(afterApply).toMatchObject({ ...R1_VALUES, ...ALL_FLAGS_SET });
    expect(emptyApply).toMatchObject({
      status: 400,
      code: "ingestion.csv.applyNeedsTwoRows",
    });
    expect(afterClear[ids.R1].isCleared).toBe(true);
    for (const filled of [afterClear[ids.R2], afterClear[ids.R3]]) {
      expect(filled).toMatchObject({
        ...R1_VALUES,
        ...ALL_FLAGS_SET,
        filledBy_ID: ids.R1,
      });
    }
    expect(afterClear[ids.R4]).toMatchObject({
      vendor_ID: AUDIBLE_VENDOR.ID,
      purchaseType_ID: null,
      earningCategory_ID: null,
    });
    expect(afterUndo[ids.R1].isCleared).toBe(false);
    expect(afterUndo[ids.R3]).toMatchObject({
      ...NO_VALUES,
      ...NO_FLAGS_SET,
      filledBy_ID: null,
    });
    expect(afterUndo[ids.R2]).toMatchObject({
      vendor_ID: AMAZON_VENDOR.ID,
      purchaseType_ID: PURCHASE_TYPE_IDS.ELECTRONICS,
      earningCategory_ID: EARNING_CATEGORY_IDS.STREAMING,
      filledBy_ID: null,
    });
    expect(
      [ids.R1, ids.R2, ids.R4].map(id => afterMatching[id].isCleared),
    ).toEqual([true, true, true]);
    expect(afterMatching[ids.R3].isCleared).toBe(false);
    expect(afterSkip?.duplicateDecision).toBe("skip");
    expect(afterImport?.duplicateDecision).toBe("import");
    expect(afterMove).toMatchObject({
      bucket: "new",
      duplicateDecision: "undecided",
    });
    expect(badCorrection).toMatchObject({
      status: 400,
      code: "ingestion.csv.parseErrorDate",
    });
    expect(stillExcluded?.bucket).toBe("excluded");
    expect(corrected).toMatchObject({
      bucket: "new",
      cardInstance_ID: card.ID,
    });
    expect(clearOnDuplicate).toMatchObject({
      status: 409,
      code: "ingestion.csv.actionNotAvailable",
    });
  });
});

describe("applyCsvCategorization", () => {
  /** Applying to selected exists to categorize many rows at once; a target that keeps its own values, or whose flags stay unset, is overwritten by the next re-evaluation. */
  it("copies the source's three values onto the targets and marks them set by the user", async () => {
    const { ids } = SLOTS.APPLY;

    const applied = await api.applyCategorization(ids.R1, [ids.R5]);

    expect(applied.status).toBeLessThan(300);
    expect(await readStoredRow(ids.R5)).toMatchObject({
      ...R1_VALUES,
      ...ALL_FLAGS_SET,
    });
  });

  /** The page refuses fewer than two selected rows before calling; the server refuses an empty target list in case anything calls it directly. */
  it("refuses an empty target list", async () => {
    const { ids } = SLOTS.APPLY;

    const refused = await api.applyCategorization(ids.R1, []);

    expect(refused.status).toBe(400);
    expect(refused.code).toBe("ingestion.csv.applyNeedsTwoRows");
  });

  /** "Apply the same categories" means the same, empties included; keeping a target's old purchase type would mix two categorizations. */
  it("copies the source's empty values too", async () => {
    const { ids } = SLOTS.APPLY_NULLS;

    await api.applyCategorization(ids.R4, [ids.R1]);

    expect(await readStoredRow(ids.R1)).toMatchObject({
      vendor_ID: AUDIBLE_VENDOR.ID,
      purchaseType_ID: null,
      earningCategory_ID: null,
      ...ALL_FLAGS_SET,
    });
  });

  /** A cleared row is confirmed and a duplicate is not under categorization; writing to either would change what the user already decided, so nothing is written. */
  it("refuses a target that is cleared, a duplicate or in another session, and writes nothing", async () => {
    const { ids } = SLOTS.APPLY_REFUSALS;
    const other = SLOTS.APPLY.ids;
    await api.rowAction(ids.R5, "clear");

    const clearedTarget = await api.applyCategorization(ids.R1, [
      ids.R2,
      ids.R5,
    ]);
    const duplicateTarget = await api.applyCategorization(ids.R1, [
      ids.R3,
      ids.D1,
    ]);
    const foreignTarget = await api.applyCategorization(ids.R1, [other.R3]);
    const untouched = await readStoredRows([ids.R2, ids.R3, other.R3]);

    for (const refused of [clearedTarget, duplicateTarget, foreignTarget]) {
      expect(refused.status).toBe(409);
      expect(refused.code).toBe("ingestion.csv.actionNotAvailable");
    }
    for (const row of Object.values(untouched)) {
      expect(row).toMatchObject({ ...NO_VALUES, vendorUserSet: false });
    }
  });
});

describe("clear", () => {
  /** Clearing one categorized row fills its identical-description siblings so a statement of repeat charges is categorized once, while a row the user already started is left alone. */
  it("clears the row and fills the same-description rows that carry none of the three values", async () => {
    const { ids } = SLOTS.CLEAR;

    const cleared = await api.rowAction(ids.R1, "clear");
    const rows = await readStoredRows(ROW_ACTION_NEW_ROWS.map(key => ids[key]));

    expect(cleared.status).toBeLessThan(300);
    expect(rows[ids.R1].isCleared).toBe(true);
    for (const filled of [rows[ids.R2], rows[ids.R3]]) {
      expect(filled).toMatchObject({
        ...R1_VALUES,
        ...ALL_FLAGS_SET,
        filledBy_ID: ids.R1,
        isCleared: false,
      });
    }
    expect(rows[ids.R4]).toMatchObject({
      vendor_ID: AUDIBLE_VENDOR.ID,
      purchaseType_ID: null,
      filledBy_ID: null,
    });
    expect(rows[ids.R5]).toMatchObject({ ...NO_VALUES, filledBy_ID: null });
  });

  /** Propagation is scoped to the session under review; reaching another card's open import would categorize rows the user has not seen. */
  it("leaves the same description in another session untouched", async () => {
    const { ids } = SLOTS.CLEAR;
    const neighbour = SLOTS.CLEAR_NEIGHBOUR.ids;

    await api.rowAction(ids.R1, "clear");

    expect(await readStoredRow(neighbour.R2)).toMatchObject({
      ...NO_VALUES,
      filledBy_ID: null,
    });
  });

  /** Undo must hand back exactly the flags a filled row had, so a value the user had deliberately emptied stays protected from re-evaluation. */
  it("records each filled row's flags from before the fill", async () => {
    const { ids } = SLOTS.PRIOR_FLAGS;
    await api.patchRow(ids.R3, { vendor_ID: null });

    await api.rowAction(ids.R1, "clear");

    expect(await readStoredRow(ids.R2)).toMatchObject({
      priorVendorUserSet: false,
      priorPurchaseTypeUserSet: false,
      priorEarningCategoryUserSet: false,
    });
    expect(await readStoredRow(ids.R3)).toMatchObject({
      priorVendorUserSet: true,
      priorPurchaseTypeUserSet: false,
      priorEarningCategoryUserSet: false,
    });
  });

  /** A row with nothing set has nothing to share; filling its siblings would raise their user-set flags and stop them ever taking a suggestion. */
  it("fills nothing when the cleared row carries none of the three values", async () => {
    const { ids } = SLOTS.EMPTY_CLEAR;

    await api.rowAction(ids.R2, "clear");
    const rows = await readStoredRows([ids.R2, ids.R3]);

    expect(rows[ids.R2].isCleared).toBe(true);
    expect(rows[ids.R3]).toMatchObject({
      ...NO_VALUES,
      ...NO_FLAGS_SET,
      filledBy_ID: null,
      isCleared: false,
    });
  });

  /** Clear confirms an uncategorized New row only; on any other row it means nothing, and the page hides it there. */
  it("refuses a duplicate, an excluded or an already cleared row", async () => {
    const { ids } = SLOTS.WRONG_BUCKET;
    await api.rowAction(ids.R5, "clear");

    const outcomes = [
      await api.rowAction(ids.D1, "clear"),
      await api.rowAction(ids.X1, "clear"),
      await api.rowAction(ids.R5, "clear"),
    ];

    for (const refused of outcomes) {
      expect(refused.status).toBe(409);
      expect(refused.code).toBe("ingestion.csv.actionNotAvailable");
    }
    expect((await readStoredRow(ids.D1))?.isCleared).toBe(false);
  });
});

describe("undoClear", () => {
  /** Undo reverts what the clear did and nothing the user did after: a filled row they then edited keeps its edit. */
  it("uncleares the row, empties the rows it filled that still hold its values, and keeps an edited one", async () => {
    const { ids } = SLOTS.UNDO;
    await api.rowAction(ids.R1, "clear");
    await api.patchRow(ids.R2, {
      earningCategory_ID: EARNING_CATEGORY_IDS.STREAMING,
    });

    const undone = await api.rowAction(ids.R1, "undoClear");
    const rows = await readStoredRows([ids.R1, ids.R2, ids.R3]);

    expect(undone.status).toBeLessThan(300);
    expect(rows[ids.R1]).toMatchObject({ isCleared: false, ...R1_VALUES });
    expect(rows[ids.R3]).toMatchObject({
      ...NO_VALUES,
      ...NO_FLAGS_SET,
      filledBy_ID: null,
    });
    expect(rows[ids.R2]).toMatchObject({
      vendor_ID: AMAZON_VENDOR.ID,
      purchaseType_ID: PURCHASE_TYPE_IDS.ELECTRONICS,
      earningCategory_ID: EARNING_CATEGORY_IDS.STREAMING,
      filledBy_ID: null,
    });
  });

  /** A row the user explicitly emptied before the fill must get that protection back, or the next edit re-suggests a value they removed. */
  it("hands a reverted row back its flags from before the fill and drops the record of them", async () => {
    const { ids } = SLOTS.PRIOR_FLAGS_UNDO;
    await api.patchRow(ids.R3, { vendor_ID: null });
    await api.rowAction(ids.R1, "clear");

    await api.rowAction(ids.R1, "undoClear");

    expect(await readStoredRow(ids.R3)).toMatchObject({
      ...NO_VALUES,
      vendorUserSet: true,
      purchaseTypeUserSet: false,
      earningCategoryUserSet: false,
      filledBy_ID: null,
      priorVendorUserSet: null,
      priorPurchaseTypeUserSet: null,
      priorEarningCategoryUserSet: null,
    });
  });

  /** A filled row the user has since cleared is a decision of its own; undoing the source must not silently unconfirm or empty it. */
  it("leaves a filled row that was cleared since with its values", async () => {
    const { ids } = SLOTS.FILLED_THEN_CLEARED;
    await api.rowAction(ids.R1, "clear");
    await api.rowAction(ids.R2, "clear");

    await api.rowAction(ids.R1, "undoClear");

    expect(await readStoredRow(ids.R2)).toMatchObject({
      ...R1_VALUES,
      isCleared: true,
      filledBy_ID: null,
    });
  });

  /** Undo has nothing to revert on a row that is not cleared. */
  it("refuses a row that is not cleared", async () => {
    const { ids } = SLOTS.WRONG_BUCKET;

    const refused = await api.rowAction(ids.R2, "undoClear");

    expect(refused.status).toBe(409);
    expect(refused.code).toBe("ingestion.csv.actionNotAvailable");
  });
});

describe("clearMatching", () => {
  /** Clear All Matching bulk-confirms the pre-filled rows of one description; confirming a row with nothing set would import it uncategorized unseen. */
  it("clears every uncleared New row of the description that carries a value, and only those", async () => {
    const { ids } = SLOTS.CLEAR_MATCHING;

    const cleared = await api.rowAction(ids.R4, "clearMatching");
    const rows = await readStoredRows(ROW_ACTION_NEW_ROWS.map(key => ids[key]));

    expect(cleared.status).toBeLessThan(300);
    expect(rows[ids.R1].isCleared).toBe(true);
    expect(rows[ids.R4].isCleared).toBe(true);
    expect(rows[ids.R2].isCleared).toBe(false);
    expect(rows[ids.R3].isCleared).toBe(false);
    expect(rows[ids.R5].isCleared).toBe(false);
    expect((await readStoredRow(SLOTS.CLEAR_NEIGHBOUR.ids.R1))?.isCleared).toBe(
      false,
    );
  });

  /** The action is offered on uncleared New rows only; elsewhere it would confirm rows from a row that is no longer under review. */
  it("refuses a cleared or duplicate row", async () => {
    const { ids } = SLOTS.WRONG_BUCKET;
    await api.rowAction(ids.R4, "clear");

    const onCleared = await api.rowAction(ids.R4, "clearMatching");
    const onDuplicate = await api.rowAction(ids.D1, "clearMatching");

    for (const refused of [onCleared, onDuplicate]) {
      expect(refused.status).toBe(409);
      expect(refused.code).toBe("ingestion.csv.actionNotAvailable");
    }
  });
});

describe("duplicate decisions", () => {
  /** The user may change their mind before saving; a decision that cannot be changed, or Move to New that keeps the decision, books or drops the wrong charge. */
  it("records Skip, then Import Anyway, then moves the row to New undecided and uncleared", async () => {
    const { ids } = SLOTS.DECISIONS;

    const skipped = await api.rowAction(ids.D1, "skip");
    const afterSkip = await readStoredRow(ids.D1);
    const imported = await api.rowAction(ids.D1, "importAnyway");
    const afterImport = await readStoredRow(ids.D1);
    const moved = await api.rowAction(ids.D1, "moveToNew");

    expect(skipped.status).toBeLessThan(300);
    expect(afterSkip?.duplicateDecision).toBe("skip");
    expect(imported.status).toBeLessThan(300);
    expect(afterImport?.duplicateDecision).toBe("import");
    expect(moved.status).toBeLessThan(300);
    expect(await readStoredRow(ids.D1)).toMatchObject({
      bucket: "new",
      duplicateDecision: "undecided",
      isCleared: false,
    });
  });

  /** Skip and Import Anyway decide a duplicate; on a New or Excluded row there is nothing to decide, and Move to New has nowhere to move a New row. */
  it("refuses the decisions off the duplicates and Move to New on a New row", async () => {
    const { ids } = SLOTS.WRONG_BUCKET;

    const outcomes = [
      await api.rowAction(ids.R3, "skip"),
      await api.rowAction(ids.X1, "importAnyway"),
      await api.rowAction(ids.R3, "moveToNew"),
    ];

    for (const refused of outcomes) {
      expect(refused.status).toBe(409);
      expect(refused.code).toBe("ingestion.csv.actionNotAvailable");
    }
    expect((await readStoredRow(ids.R3))?.duplicateDecision).toBeNull();
  });
});

describe("moveToNew on an excluded row", () => {
  /** A correction that still fails must say which field and keep the row out of review; a guessed date would book the charge on the wrong day. */
  it("refuses a correction that still does not parse, on the corrected value, and keeps the row Excluded", async () => {
    const { ids } = SLOTS.EXCLUDED_STILL_BAD;
    await api.patchRow(ids.X1, {
      correctedValue: ROW_ACTION_EXCLUDED_LINE.STILL_BAD_DATE,
    });

    const refused = await api.rowAction(ids.X1, "moveToNew");

    expect(refused.status).toBe(400);
    expect(refused.code).toBe("ingestion.csv.parseErrorDate");
    expect(refused.target).toMatch(/correctedValue$/);
    expect((await readStoredRow(ids.X1))?.bucket).toBe("excluded");
  });

  /** Only the server knows the file's columns and sign convention, so the corrected line is decoded there and lands in review like any parsed row. */
  it("re-reads the line with the correction and moves the row to New", async () => {
    const { ids, card } = SLOTS.EXCLUDED_CORRECTION;
    await api.patchRow(ids.X1, {
      correctedValue: ROW_ACTION_EXCLUDED_LINE.CORRECTED_DATE,
    });

    const moved = await api.rowAction(ids.X1, "moveToNew");

    expect(moved.status).toBeLessThan(300);
    expect(await readStoredRow(ids.X1)).toMatchObject({
      bucket: "new",
      postedAt: ROW_ACTION_EXCLUDED_LINE.CORRECTED_DATE,
      amount: ROW_ACTION_EXCLUDED_LINE.AMOUNT,
      rawDescription: ROW_ACTION_EXCLUDED_LINE.DESCRIPTION,
      cardInstance_ID: card.ID,
      isCleared: false,
    });
  });

  /** A corrected line can turn out to be a charge already booked; landing it in New would import it twice. */
  it("lands a corrected line that matches a booked charge among the duplicates", async () => {
    const { ids } = SLOTS.CORRECTED_TO_DUPLICATE;
    const booking = buildCorrectedLineBooking(
      ROW_ACTION_SLOTS.CORRECTED_TO_DUPLICATE,
    );
    await seedBookedTransactions([booking]);
    await api.patchRow(ids.X1, {
      correctedValue: ROW_ACTION_EXCLUDED_LINE.CORRECTED_DATE,
    });

    await api.rowAction(ids.X1, "moveToNew");

    expect(await readStoredRow(ids.X1)).toMatchObject({
      bucket: "duplicate",
      matchedTransaction_ID: booking.ID,
      duplicateDecision: "undecided",
    });
  });

  /** An empty correction has nothing to re-read; it is a slip the page can show, not a parse failure. */
  it("refuses an empty correction", async () => {
    const { ids } = SLOTS.GUARDS;
    await api.patchRow(ids.X1, { correctedValue: "" });

    const refused = await api.rowAction(ids.X1, "moveToNew");

    expect(refused.status).toBe(400);
    expect(refused.code).toBe("csv.correctionRequired");
    expect((await readStoredRow(ids.X1))?.bucket).toBe("excluded");
  });
});

describe("the row's calculated elements", () => {
  /** The inline actions are shown or hidden by these guards; a wrong guard offers an action the server will refuse, or hides one the user needs. */
  it("offers each action only on the rows it applies to", async () => {
    const { ids } = SLOTS.CLEAR_NEIGHBOUR;
    const query = "?$select=canClear,canUndoClear,canDecide,canMoveToNew";

    const newRow = await api.readRow(ids.R2, query);
    const duplicate = await api.readRow(ids.D1, query);
    const excluded = await api.readRow(ids.X1, query);

    expect(newRow.data).toMatchObject({
      canClear: true,
      canUndoClear: false,
      canDecide: false,
      canMoveToNew: false,
    });
    expect(duplicate.data).toMatchObject({
      canClear: false,
      canUndoClear: false,
      canDecide: true,
      canMoveToNew: true,
    });
    expect(excluded.data).toMatchObject({
      canClear: false,
      canUndoClear: false,
      canDecide: false,
      canMoveToNew: true,
    });
  });

  /** Undo is the only way back from a clear, so a cleared row must offer it and no longer offer Clear. */
  it("swaps Clear for Undo once a row is cleared", async () => {
    const { ids } = SLOTS.GUARDS;
    await api.rowAction(ids.R5, "clear");

    const cleared = await api.readRow(ids.R5, "?$select=canClear,canUndoClear");

    expect(cleared.data).toMatchObject({ canClear: false, canUndoClear: true });
  });

  /** The Decision and bucket statuses are coloured from these columns; a wrong value paints an undecided duplicate as resolved. */
  it("colours the bucket, the decision and the error", async () => {
    const { ids } = SLOTS.CLEAR_NEIGHBOUR;
    const query =
      "?$select=bucketCriticality,duplicateDecisionCriticality,errorCriticality";

    const newRow = await api.readRow(ids.R2, query);
    const duplicate = await api.readRow(ids.D1, query);
    const excluded = await api.readRow(ids.X1, query);

    expect(newRow.data.bucketCriticality).toBe(3);
    expect(duplicate.data).toMatchObject({
      bucketCriticality: 2,
      duplicateDecisionCriticality: 2,
    });
    expect(excluded.data).toMatchObject({
      bucketCriticality: 1,
      errorCriticality: 1,
    });
  });

  /** Skip reads as a neutral settled choice and Import Anyway as a positive one; the colours must follow the decision as it changes. */
  it("colours Skip neutral and Import Anyway positive", async () => {
    const { ids } = SLOTS.GUARDS;
    await api.rowAction(ids.D1, "skip");
    const skipped = await api.readRow(
      ids.D1,
      "?$select=duplicateDecisionCriticality",
    );
    await api.rowAction(ids.D1, "importAnyway");

    const imported = await api.readRow(
      ids.D1,
      "?$select=duplicateDecisionCriticality",
    );

    expect(skipped.data.duplicateDecisionCriticality).toBe(0);
    expect(imported.data.duplicateDecisionCriticality).toBe(3);
  });

  /** The side-by-side review compares the CSV row with the booked charge, so the booked side must come from the matched transaction and the file name from the row's file. */
  it("reads the matched charge and the file name onto the row", async () => {
    const { ids, booked, session } = SLOTS.CLEAR_NEIGHBOUR;

    const duplicate = await api.readRow(
      ids.D1,
      "?$select=matchedPostedAt,matchedRawDescription,matchedAmount,fileName",
    );

    expect(duplicate.data).toMatchObject({
      matchedPostedAt: booked.postedAt,
      matchedRawDescription: booked.rawDescription,
      matchedAmount: booked.amount,
      fileName: session.files[0].fileName,
    });
  });

  /** The three tables bind to these navigations; a row in the wrong one shows up under the wrong tab. */
  it("splits the session's rows into its New, duplicate and excluded navigations", async () => {
    const { session, ids } = SLOTS.CLEAR_NEIGHBOUR;

    const newRows = await api.readCollection(
      `ImportSessions(${session.ID})/newRows?$select=ID`,
    );
    const duplicateRows = await api.readCollection(
      `ImportSessions(${session.ID})/duplicateRows?$select=ID`,
    );
    const excludedRows = await api.readCollection(
      `ImportSessions(${session.ID})/excludedRows?$select=ID`,
    );

    expect(newRows.data.value.map(row => row.ID).sort()).toEqual(
      ROW_ACTION_NEW_ROWS.map(key => ids[key]).sort(),
    );
    expect(duplicateRows.data.value.map(row => row.ID)).toEqual([ids.D1]);
    expect(excludedRows.data.value.map(row => row.ID)).toEqual([ids.X1]);
  });
});
