// Saves CSV import sessions over OData against SQLite: the refusals that keep an
// unfinished review from booking, the one-transaction booking with its Import
// Log, and the summary the page shows afterwards.

import cds from "@sap/cds";

import {
  SAVED_SESSION,
  SAVE_FIRST_BOOKED,
  SAVE_FIRST_EXPECTED,
  SAVE_FIRST_IDS,
  SAVE_FIRST_SESSION,
  SAVE_NOTHING_CLEARED_SESSION,
  SAVE_UNDECIDED_SESSION,
} from "../data/csvSessionSeeds.js";
import {
  AMAZON_VENDOR,
  PURCHASE_TYPE_IDS,
  SCOTIA_CARDS,
} from "../data/csvSessionWorld.js";
import {
  bindTransactionService,
  buildSessionApi,
  countStoredFiles,
  installImportLogFailure,
  readImportLogsOfCard,
  readStoredSession,
  readStoredSessionRows,
  readTransactionsOfCards,
  seedBookedTransactions,
  seedSessionWorld,
  seedSessions,
  withImportLogFailing,
} from "../support/csvSession.js";

const http = cds.test("serve", "--with-mocks", "--in-memory");
const api = buildSessionApi(http);

beforeAll(async () => {
  await bindTransactionService();
  await installImportLogFailure();
  await seedSessionWorld();
  await seedBookedTransactions([SAVE_FIRST_BOOKED]);
  await seedSessions([
    SAVE_FIRST_SESSION,
    SAVE_UNDECIDED_SESSION,
    SAVE_NOTHING_CLEARED_SESSION,
    SAVED_SESSION,
  ]);
});

describe("save refuses an unfinished review", () => {
  /** An undecided duplicate is a charge nobody looked at; saving past it either drops a real charge or books one twice. */
  it("refuses while a duplicate is undecided, naming how many remain, and books nothing", async () => {
    const refused = await api.sessionAction(SAVE_UNDECIDED_SESSION.ID, "save");

    expect(refused.status).toBe(409);
    expect(refused.code).toBe("ingestion.csv.undecidedDuplicates");
    expect(refused.message).toMatch(/\b1\b/);
    expect(
      await readTransactionsOfCards([SCOTIA_CARDS.SAVE_UNDECIDED.ID]),
    ).toEqual([]);
    expect((await readStoredSession(SAVE_UNDECIDED_SESSION.ID))?.state).toBe(
      "open",
    );
  });

  /** A save with nothing cleared and nothing imported anyway would write an empty Import Log and close the review for nothing. */
  it("refuses when nothing is cleared or imported anyway", async () => {
    const refused = await api.sessionAction(
      SAVE_NOTHING_CLEARED_SESSION.ID,
      "save",
    );

    expect(refused.status).toBe(400);
    expect(refused.code).toBe("csv.noRowsToSave");
    expect(
      await readImportLogsOfCard(SCOTIA_CARDS.SAVE_NOTHING_CLEARED.ID),
    ).toEqual([]);
    expect(
      (await readStoredSession(SAVE_NOTHING_CLEARED_SESSION.ID))?.state,
    ).toBe("open");
  });

  /** A saved session's rows are already booked; saving it again could only write a second Import Log. */
  it("refuses a session that is already saved", async () => {
    const refused = await api.sessionAction(SAVED_SESSION.ID, "save");

    expect(refused.status).toBe(409);
    expect(refused.code).toBe("ingestion.csv.sessionNotOpen");
  });
});

describe("save books the review in one transaction", () => {
  /** A half-written save would leave transactions with no Import Log, or a closed session whose rows never booked; either way the next import double-counts or loses spend. */
  it("rolls everything back when the Import Log cannot be written, then books it all on a clean retry", async () => {
    const failed = await withImportLogFailing(() =>
      api.sessionAction(SAVE_FIRST_IDS.SESSION, "save"),
    );
    const transactionsAfterFailure = await readTransactionsOfCards([
      SCOTIA_CARDS.SAVE_FIRST.ID,
    ]);
    const logsAfterFailure = await readImportLogsOfCard(
      SCOTIA_CARDS.SAVE_FIRST.ID,
    );
    const sessionAfterFailure = await readStoredSession(SAVE_FIRST_IDS.SESSION);
    const rowsAfterFailure = await readStoredSessionRows(
      SAVE_FIRST_IDS.SESSION,
    );
    const filesAfterFailure = await countStoredFiles([
      SAVE_FIRST_IDS.NOV_FILE,
      SAVE_FIRST_IDS.DEC_FILE,
    ]);

    const saved = await api.sessionAction(SAVE_FIRST_IDS.SESSION, "save");
    const booked = (
      await readTransactionsOfCards([SCOTIA_CARDS.SAVE_FIRST.ID])
    ).filter(transaction => transaction.ID !== SAVE_FIRST_BOOKED.ID);
    const logs = await readImportLogsOfCard(SCOTIA_CARDS.SAVE_FIRST.ID);
    const session = await readStoredSession(SAVE_FIRST_IDS.SESSION);

    expect(failed.status).toBe(500);
    expect(failed.code).toBe("ingestion.csv.saveFailed");
    expect(transactionsAfterFailure.map(transaction => transaction.ID)).toEqual(
      [SAVE_FIRST_BOOKED.ID],
    );
    expect(logsAfterFailure).toEqual([]);
    expect(sessionAfterFailure).toMatchObject({
      state: "open",
      importLog_ID: null,
    });
    expect(rowsAfterFailure).toHaveLength(SAVE_FIRST_SESSION.rows.length);
    expect(filesAfterFailure).toBe(2);

    expect(saved.status).toBe(200);
    expect(
      booked
        .map(transaction => transaction.amount)
        .sort((left, right) => left - right),
    ).toEqual(
      [...SAVE_FIRST_EXPECTED.BOOKED_AMOUNTS].sort(
        (left, right) => left - right,
      ),
    );
    expect(booked.every(transaction => transaction.source === "csv")).toBe(
      true,
    );
    expect(logs).toEqual([
      expect.objectContaining({
        fileName: SAVE_FIRST_EXPECTED.FILE_NAME,
        transactionCount: SAVE_FIRST_EXPECTED.TRANSACTION_COUNT,
        totalAmount: SAVE_FIRST_EXPECTED.TOTAL_AMOUNT,
        skippedCount: SAVE_FIRST_EXPECTED.SKIPPED_COUNT,
      }),
    ]);
    expect(session).toMatchObject({
      state: "saved",
      importLog_ID: logs[0]?.ID,
    });
    expect(await readStoredSessionRows(SAVE_FIRST_IDS.SESSION)).toEqual([]);
    expect(
      await countStoredFiles([
        SAVE_FIRST_IDS.NOV_FILE,
        SAVE_FIRST_IDS.DEC_FILE,
      ]),
    ).toBe(0);
    expect(saved.data).toMatchObject({
      importLogId: logs[0]?.ID,
      transactionCount: SAVE_FIRST_EXPECTED.TRANSACTION_COUNT,
      totalAmount: SAVE_FIRST_EXPECTED.TOTAL_AMOUNT,
      topVendorName: SAVE_FIRST_EXPECTED.TOP_VENDOR,
      newVendorNames: SAVE_FIRST_EXPECTED.NEW_VENDORS,
    });
    expect(
      booked.find(transaction => transaction.amount === -40),
    ).toMatchObject({
      vendor_ID: AMAZON_VENDOR.ID,
      purchaseType_ID: PURCHASE_TYPE_IDS.ELECTRONICS,
      cardInstance_ID: SCOTIA_CARDS.SAVE_FIRST.ID,
    });
  });
});
