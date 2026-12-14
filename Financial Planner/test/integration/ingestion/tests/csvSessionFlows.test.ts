// Runs whole CSV imports over OData against SQLite, upload to save, the way the
// wizard drives them: a clean statement, a statement overlapping booked
// charges, and an Amex statement spread over supplementary cards.

import cds from "@sap/cds";

import {
  AMEX_FAMILY_ATTRIBUTION,
  AMEX_FAMILY_CARD_IDS,
  AMEX_FAMILY_FILE,
  DEDUP_BOOKED_TRANSACTIONS,
  DEDUP_FILE,
  HAPPY_PATH_EXPECTED,
  HAPPY_PATH_FILE,
} from "../data/csvSessionFiles.js";
import {
  AMEX_MAIN_CARD,
  CINEPLEX_VALUES,
  CINEPLEX_VENDOR,
  SCOTIA_CARDS,
} from "../data/csvSessionWorld.js";
import {
  bindTransactionService,
  buildSessionApi,
  clearRemainingRows,
  countStoredFiles,
  readImportLogsOfCard,
  readStoredSession,
  readStoredSessionRows,
  readTransactionsOfCards,
  seedBookedTransactions,
  seedSessionWorld,
} from "../support/csvSession.js";

const http = cds.test("serve", "--with-mocks", "--in-memory");
const api = buildSessionApi(http);

beforeAll(async () => {
  await bindTransactionService();
  await seedSessionWorld();
  await seedBookedTransactions(DEDUP_BOOKED_TRANSACTIONS);
});

describe("a CSV import from upload to save", () => {
  /** The everyday path: one categorization reaches every repeat of a merchant, every cleared row books on the selected card, and the review leaves nothing staged. */
  it("imports a clean statement with one categorization propagated and every row cleared", async () => {
    const started = await api.startImport(SCOTIA_CARDS.HAPPY_PATH.ID, [
      HAPPY_PATH_FILE,
    ]);
    const sessionId = String(started.data.ID);
    const staged = await api.readSession(
      sessionId,
      "?$select=newCount,duplicateCount,excludedCount",
    );
    const cineplexRows = (await readStoredSessionRows(sessionId))
      .filter(
        row => row.rawDescription === HAPPY_PATH_EXPECTED.SHARED_DESCRIPTION,
      )
      .sort((left, right) =>
        String(left.postedAt).localeCompare(String(right.postedAt)),
      );
    await api.patchRow(cineplexRows[0].ID, CINEPLEX_VALUES);
    await api.rowAction(cineplexRows[0].ID, "clear");
    const secondCineplex = (await readStoredSessionRows(sessionId)).find(
      row => row.ID === cineplexRows[1].ID,
    );
    await clearRemainingRows(api, sessionId);
    const progress = await api.readSession(
      sessionId,
      "?$select=clearedCount,newCount,progressPercent,clearedAmount",
    );
    const files = await api.readCollection(
      `ImportSessions(${sessionId})/files?$select=ID`,
    );

    const saved = await api.sessionAction(sessionId, "save");

    const booked = await readTransactionsOfCards([SCOTIA_CARDS.HAPPY_PATH.ID]);
    const logs = await readImportLogsOfCard(SCOTIA_CARDS.HAPPY_PATH.ID);
    expect(staged.data).toMatchObject({
      newCount: HAPPY_PATH_EXPECTED.ROW_COUNT,
      duplicateCount: 0,
      excludedCount: 0,
    });
    expect(secondCineplex).toMatchObject(CINEPLEX_VALUES);
    expect(progress.data).toMatchObject({
      clearedCount: HAPPY_PATH_EXPECTED.ROW_COUNT,
      newCount: HAPPY_PATH_EXPECTED.ROW_COUNT,
      progressPercent: 100,
      clearedAmount: HAPPY_PATH_EXPECTED.TOTAL_AMOUNT,
    });
    expect(saved.data).toMatchObject({
      transactionCount: HAPPY_PATH_EXPECTED.ROW_COUNT,
      totalAmount: HAPPY_PATH_EXPECTED.TOTAL_AMOUNT,
      topVendorName: CINEPLEX_VENDOR.name,
    });
    expect(booked).toHaveLength(HAPPY_PATH_EXPECTED.ROW_COUNT);
    expect(booked.every(transaction => transaction.source === "csv")).toBe(
      true,
    );
    expect(
      booked.filter(
        transaction =>
          transaction.rawDescription === HAPPY_PATH_EXPECTED.SHARED_DESCRIPTION,
      ),
    ).toEqual([
      expect.objectContaining(CINEPLEX_VALUES),
      expect.objectContaining(CINEPLEX_VALUES),
    ]);
    expect(logs).toEqual([
      expect.objectContaining({
        transactionCount: HAPPY_PATH_EXPECTED.ROW_COUNT,
      }),
    ]);
    expect(await readStoredSession(sessionId)).toMatchObject({
      state: "saved",
      importLog_ID: logs[0]?.ID,
    });
    expect(await readStoredSessionRows(sessionId)).toEqual([]);
    expect(files.data.value).toHaveLength(1);
    expect(
      await countStoredFiles(files.data.value.map(file => String(file.ID))),
    ).toBe(0);
  });

  /** An overlapping export must surface its booked charges for a decision, and only the one the user imports anyway may book again. */
  it("flags the booked charges as duplicates and imports the new rows plus the one imported anyway", async () => {
    const started = await api.startImport(SCOTIA_CARDS.DEDUP.ID, [DEDUP_FILE]);
    const sessionId = String(started.data.ID);
    const tabs = await api.readSession(
      sessionId,
      "?$select=newCount,duplicateCount,excludedCount",
    );
    const duplicates = (await readStoredSessionRows(sessionId))
      .filter(row => row.bucket === "duplicate")
      .sort((left, right) =>
        String(left.rawDescription).localeCompare(String(right.rawDescription)),
      );
    for (const duplicate of duplicates.slice(0, 4)) {
      await api.rowAction(duplicate.ID, "skip");
    }
    await api.rowAction(duplicates[4].ID, "importAnyway");
    await clearRemainingRows(api, sessionId);
    const stepThree = await api.readSession(
      sessionId,
      "?$select=duplicatesSkippedCount,toImportCount",
    );

    const saved = await api.sessionAction(sessionId, "save");

    expect(tabs.data).toMatchObject({
      newCount: 10,
      duplicateCount: 5,
      excludedCount: 0,
    });
    expect(stepThree.data).toMatchObject({
      duplicatesSkippedCount: 4,
      toImportCount: 11,
    });
    expect(saved.data.transactionCount).toBe(11);
    expect(await readTransactionsOfCards([SCOTIA_CARDS.DEDUP.ID])).toHaveLength(
      DEDUP_BOOKED_TRANSACTIONS.length + 11,
    );
  });

  /** Each cardmember's spend counts toward their own card; the Card dropdown may offer only this account's cards, or a charge could land on a stranger's card. */
  it("books an Amex statement on each cardmember's own card", async () => {
    const started = await api.startImport(AMEX_MAIN_CARD.ID, [
      AMEX_FAMILY_FILE,
    ]);
    const sessionId = String(started.data.ID);
    const dropdown = await api.readCollection(
      `ImportSessions(${sessionId})/attributionCards?$select=ID`,
    );
    await clearRemainingRows(api, sessionId);

    await api.sessionAction(sessionId, "save");

    const booked = await readTransactionsOfCards(AMEX_FAMILY_CARD_IDS);
    expect(started.data.showCardColumn).toBe(true);
    expect((dropdown.data.value ?? []).map(card => card.ID).sort()).toEqual(
      [...AMEX_FAMILY_CARD_IDS].sort(),
    );
    expect(
      Object.fromEntries(
        booked.map(transaction => [
          transaction.rawDescription,
          transaction.cardInstance_ID,
        ]),
      ),
    ).toEqual(AMEX_FAMILY_ATTRIBUTION);
  });
});
