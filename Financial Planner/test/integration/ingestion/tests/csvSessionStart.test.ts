// Opens, resumes and discards CSV import sessions over OData against SQLite:
// what startCsvImport stages from the files, which cards it refuses, the one
// open session per card, and the wizard step a resumed import reopens at.

import cds from "@sap/cds";

import {
  AMEX_FAMILY_ATTRIBUTION,
  AMEX_FAMILY_CARD_IDS,
  AMEX_FAMILY_FILE,
  AMEX_SOLO_FILE,
  EMPTY_UPLOAD_FILE,
  GARBAGE_UPLOAD_FILE,
  SMALL_FILE,
  START_BOOKED_TRANSACTION,
  START_FILE,
  START_FILE_EXPECTED,
  TWO_FILES,
} from "../data/csvSessionFiles.js";
import {
  EMPTY_SESSION,
  FILELESS_ROW,
  FILELESS_ROW_SESSION,
  OPEN_A_IDS,
  OPEN_A_SESSION,
  SAVED_SESSION,
} from "../data/csvSessionSeeds.js";
import {
  AMEX_MAIN_CARD,
  AMEX_SOLO_CARD,
  CARD_ENCRYPTED_FIELDS,
  NETFLIX_VENDOR,
  NO_FORMAT_CARD,
  SCOTIA_CARDS,
  SCOTIA_FORMAT_NAME,
} from "../data/csvSessionWorld.js";
import {
  bindTransactionService,
  buildSessionApi,
  countStoredFiles,
  insertStagedRow,
  readStoredSession,
  readStoredSessionRows,
  readStoredSessionsOfCard,
  seedBookedTransactions,
  seedSessionWorld,
  seedSessions,
  valuesOf,
} from "../support/csvSession.js";

const http = cds.test("serve", "--with-mocks", "--in-memory");
const api = buildSessionApi(http);

beforeAll(async () => {
  await bindTransactionService();
  await seedSessionWorld();
  await seedBookedTransactions([START_BOOKED_TRANSACTION]);
  await seedSessions([OPEN_A_SESSION, SAVED_SESSION, EMPTY_SESSION]);
});

describe("startCsvImport", () => {
  /** The review is resumable only because every parsed row lands server-side, already deduplicated and categorized; a lost or mis-bucketed row is lost spend or a double count. */
  it("stages every parsed row of the upload in a new open session at the review step", async () => {
    const started = await api.startImport(SCOTIA_CARDS.START.ID, [START_FILE]);
    const sessionId = String(started.data.ID);
    const session = await api.readSession(sessionId, "?$expand=files");
    const rows = await readStoredSessionRows(sessionId);
    const byDescription = (description: string) =>
      rows.find(row => row.rawDescription === description);
    const excluded = rows.find(row => row.bucket === "excluded");

    expect(started.status).toBe(200);
    expect(session.data).toMatchObject({
      state: "open",
      wizardStep: 2,
      showCardColumn: false,
    });
    expect(session.data.files).toEqual([
      expect.objectContaining({
        fileName: START_FILE.fileName,
        formatConfigName: SCOTIA_FORMAT_NAME,
        parsedRowCount: 4,
        skippedCount: 1,
      }),
    ]);
    expect(rows).toHaveLength(4);
    expect(byDescription(START_FILE_EXPECTED.PATTERN_ROW)).toMatchObject({
      bucket: "new",
      vendor_ID: NETFLIX_VENDOR.ID,
      suggestedVendor_ID: NETFLIX_VENDOR.ID,
      vendorUserSet: false,
      purchaseTypeUserSet: false,
      earningCategoryUserSet: false,
      isCleared: false,
      amount: -16.99,
    });
    expect(byDescription(START_FILE_EXPECTED.DUPLICATE_ROW)).toMatchObject({
      bucket: "duplicate",
      matchedTransaction_ID: START_BOOKED_TRANSACTION.ID,
      duplicateDecision: "undecided",
    });
    expect(byDescription(START_FILE_EXPECTED.PLAIN_ROW)?.bucket).toBe("new");
    expect(excluded).toMatchObject({
      correctedValue: START_FILE_EXPECTED.BAD_DATE,
    });
    expect(session.data).toMatchObject({
      newCount: 2,
      duplicateCount: 1,
      excludedCount: 1,
      pendingSkippedCount: 1,
    });
  });

  /** An Excluded row is fixed by re-reading its own line, so the failed cell, its key, its raw value and the line itself must all be kept. */
  it("keeps an unparseable row as Excluded with the failed cell and its line", async () => {
    const started = await api.startImport(SCOTIA_CARDS.REFUSED.ID, [
      START_FILE,
    ]);
    const excluded = await api.readCollection(
      `ImportSessions(${String(started.data.ID)})/excludedRows?$select=errorField,errorMessageKey,errorValue,correctedValue,rawLine,sourceRowNumber`,
    );
    const pattern = await api.readCollection(
      `ImportSessions(${String(started.data.ID)})/newRows?$filter=rawDescription eq '${encodeURIComponent(START_FILE_EXPECTED.PATTERN_ROW)}'&$select=sourceRowNumber`,
    );

    expect(excluded.data.value).toEqual([
      expect.objectContaining({
        errorField: "date",
        errorMessageKey: START_FILE_EXPECTED.PARSE_ERROR_DATE_KEY,
        errorValue: START_FILE_EXPECTED.BAD_DATE,
        correctedValue: START_FILE_EXPECTED.BAD_DATE,
        rawLine: START_FILE_EXPECTED.EXCLUDED_RAW_LINE,
        sourceRowNumber: START_FILE_EXPECTED.EXCLUDED_ROW_LINE,
      }),
    ]);
    expect(valuesOf(pattern, "sourceRowNumber")).toEqual([
      START_FILE_EXPECTED.PATTERN_ROW_LINE,
    ]);
  });

  /** Without a format config the file cannot be read; a session created anyway would block the card behind an import that can never finish. */
  it("refuses a card whose issuer has no format config and creates no session", async () => {
    const refused = await api.startImport(NO_FORMAT_CARD.ID, [SMALL_FILE]);

    expect(refused.status).toBe(409);
    expect(refused.code).toBe("ingestion.csv.noFormatConfig");
    expect(await readStoredSessionsOfCard(NO_FORMAT_CARD.ID)).toEqual([]);
  });

  /** An import with nothing to review is a user slip, so it is refused with a message the upload step can show, not an empty session. */
  it("refuses an upload with no file", async () => {
    const refused = await api.startImport(SCOTIA_CARDS.NONE_B.ID, []);

    expect(refused.status).toBe(400);
    expect(refused.code).toBe("csv.fileRequired");
    expect(await readStoredSessionsOfCard(SCOTIA_CARDS.NONE_B.ID)).toEqual([]);
  });

  /** An empty or foreign-format file opens a session with nothing to review that blocks the card until discarded, so it is refused like no file. */
  it("refuses an empty file and a file in no known format, creating no session", async () => {
    const outcomes = [
      await api.startImport(SCOTIA_CARDS.EMPTY_UPLOAD.ID, [EMPTY_UPLOAD_FILE]),
      await api.startImport(SCOTIA_CARDS.GARBAGE_UPLOAD.ID, [
        GARBAGE_UPLOAD_FILE,
      ]),
    ];

    expect(outcomes.map(outcome => outcome.status)).toEqual([400, 400]);
    expect(outcomes.map(outcome => outcome.code)).toEqual([
      "csv.fileRequired",
      "csv.fileRequired",
    ]);
    expect(
      await readStoredSessionsOfCard(SCOTIA_CARDS.EMPTY_UPLOAD.ID),
    ).toEqual([]);
    expect(
      await readStoredSessionsOfCard(SCOTIA_CARDS.GARBAGE_UPLOAD.ID),
    ).toEqual([]);
  });

  /** The rule counts rows across the whole upload, so several files that each parse to nothing are still nothing to review. */
  it("refuses several files that together parse to no row", async () => {
    const refused = await api.startImport(SCOTIA_CARDS.NOTHING_TOGETHER.ID, [
      EMPTY_UPLOAD_FILE,
      GARBAGE_UPLOAD_FILE,
    ]);

    expect(refused.status).toBe(400);
    expect(refused.code).toBe("csv.fileRequired");
    expect(
      await readStoredSessionsOfCard(SCOTIA_CARDS.NOTHING_TOGETHER.ID),
    ).toEqual([]);
  });

  /** Refusing per file instead of per upload would turn away a real export just because an empty one was picked with it. */
  it("opens a session when an empty file comes with a file that has rows", async () => {
    const started = await api.startImport(SCOTIA_CARDS.EMPTY_BESIDE_ROWS.ID, [
      EMPTY_UPLOAD_FILE,
      SMALL_FILE,
    ]);

    expect(started.status).toBe(200);
    expect(await readStoredSessionRows(String(started.data.ID))).toHaveLength(
      1,
    );
  });

  /** A session belongs to a card; without one there is no format to parse with and nothing to attribute rows to. */
  it("refuses an upload with no card", async () => {
    const refused = await api.startImport(null, [SMALL_FILE]);

    expect(refused.status).toBe(400);
    expect(refused.target).toBe("cardInstance_ID");
  });

  /** Two exports uploaded together stay two files: the log names both, and a corrected row is re-read from its own file at its own line. */
  it("records each file and numbers each row by the line in its own file", async () => {
    const started = await api.startImport(SCOTIA_CARDS.TWO_FILES.ID, TWO_FILES);
    const sessionId = String(started.data.ID);
    const files = await api.readCollection(
      `ImportSessions(${sessionId})/files?$select=fileName,parsedRowCount,skippedCount`,
    );
    const rows = await api.readCollection(
      `ImportSessions(${sessionId})/rows?$select=fileName,sourceRowNumber`,
    );
    const session = await api.readSession(
      sessionId,
      "?$select=pendingSkippedCount",
    );

    expect(valuesOf(files, "fileName")).toEqual(
      TWO_FILES.map(file => file.fileName).sort(),
    );
    expect(valuesOf(files, "parsedRowCount")).toEqual([1, 1]);
    expect(valuesOf(files, "skippedCount")).toEqual([1, 2]);
    expect(valuesOf(rows, "fileName")).toEqual(
      TWO_FILES.map(file => file.fileName).sort(),
    );
    expect(valuesOf(rows, "sourceRowNumber")).toEqual([2, 2]);
    expect(session.data.pendingSkippedCount).toBe(3);
  });

  /** A supplementary cardholder's charge booked on the primary card misstates both cards' spend and bonus progress. */
  it("attributes each Amex cardmember's charge to their own card and shows the Card column", async () => {
    const started = await api.startImport(AMEX_MAIN_CARD.ID, [
      AMEX_FAMILY_FILE,
    ]);
    const sessionId = String(started.data.ID);
    const rows = await readStoredSessionRows(sessionId);
    const attributionCards = await api.readCollection(
      `ImportSessions(${sessionId})/attributionCards?$select=ID`,
    );

    expect(started.data.showCardColumn).toBe(true);
    expect(
      Object.fromEntries(
        rows.map(row => [row.rawDescription, row.cardInstance_ID]),
      ),
    ).toEqual(AMEX_FAMILY_ATTRIBUTION);
    expect(valuesOf(attributionCards, "ID")).toEqual(
      [...AMEX_FAMILY_CARD_IDS].sort(),
    );
  });

  /** The Card column only helps when there is a choice to make and a cardmember to default from; shown otherwise it is noise on every row. */
  it("hides the Card column without a supplementary card or without a cardmember column", async () => {
    const amexSolo = await api.startImport(AMEX_SOLO_CARD.ID, [AMEX_SOLO_FILE]);
    const scotiaWithSupp = await api.startImport(SCOTIA_CARDS.WITH_SUPP.ID, [
      SMALL_FILE,
    ]);

    expect(amexSolo.data.showCardColumn).toBe(false);
    expect(scotiaWithSupp.data.showCardColumn).toBe(false);
  });
});

describe("one open session per card", () => {
  /** Two open reviews of one card would let the same rows be saved twice; discarding must leave no orphan file or row behind. */
  it("refuses a second session, discards the open one with its files and rows, then starts again", async () => {
    const refused = await api.startImport(SCOTIA_CARDS.OPEN_A.ID, [SMALL_FILE]);
    const sessionsWhileOpen = await readStoredSessionsOfCard(
      SCOTIA_CARDS.OPEN_A.ID,
    );

    const discarded = await api.sessionAction(OPEN_A_IDS.SESSION, "discard");
    const restarted = await api.startImport(SCOTIA_CARDS.OPEN_A.ID, [
      SMALL_FILE,
    ]);

    expect(refused.status).toBe(409);
    expect(refused.code).toBe("ingestion.csv.sessionOpen");
    expect(sessionsWhileOpen.map(session => session.ID)).toEqual([
      OPEN_A_IDS.SESSION,
    ]);
    expect(discarded.status).toBeLessThan(300);
    expect(await readStoredSession(OPEN_A_IDS.SESSION)).toBeNull();
    expect(await countStoredFiles([OPEN_A_IDS.FILE])).toBe(0);
    expect(await readStoredSessionRows(OPEN_A_IDS.SESSION)).toEqual([]);
    expect(restarted.status).toBe(200);
    expect(restarted.data.state).toBe("open");
  });

  /** The card table's Import cell is how the user learns an import is waiting; it must read In Progress only while a session is open. */
  it("marks a card with an open session In Progress and leaves the others empty", async () => {
    const query =
      "?$select=openImportState,openImportCriticality&$expand=openImportStateType";

    const open = await api.readCard(SCOTIA_CARDS.EMPTY.ID, query);
    const none = await api.readCard(SCOTIA_CARDS.NONE_B.ID, query);
    const saved = await api.readCard(SCOTIA_CARDS.SAVED_ALREADY.ID, query);

    expect(open.data).toMatchObject({
      openImportState: "open",
      openImportCriticality: 2,
      openImportStateType: expect.objectContaining({ name: "In Progress" }),
    });
    expect(none.data).toMatchObject({
      openImportState: null,
      openImportCriticality: 0,
    });
    expect(saved.data).toMatchObject({
      openImportState: null,
      openImportCriticality: 0,
    });
  });

  /** A saved session's transactions are booked; discarding it now would delete the record of an import that happened. */
  it("refuses to discard a saved session", async () => {
    const refused = await api.sessionAction(SAVED_SESSION.ID, "discard");

    expect(refused.status).toBe(409);
    expect(refused.code).toBe("ingestion.csv.sessionNotOpen");
    expect((await readStoredSession(SAVED_SESSION.ID))?.state).toBe("saved");
  });
});

describe("the session over OData", () => {
  /** Resume reopens the import at the step it was left on; a step that is not stored sends the user back to Step 1. */
  it("stores the wizard step the page moves to", async () => {
    const patched = await api.patchSession(EMPTY_SESSION.ID, { wizardStep: 3 });

    expect(patched.status).toBe(200);
    expect((await readStoredSession(EMPTY_SESSION.ID))?.wizardStep).toBe(3);
  });

  /** The wizard has three steps; a stored step past them reopens a page that does not exist. */
  it("refuses a wizard step outside 1 to 3", async () => {
    const refused = await api.patchSession(EMPTY_SESSION.ID, { wizardStep: 4 });

    expect(refused.status).toBe(400);
    expect(refused.message).toBe(
      "The import wizard has three steps; choose step 1, 2 or 3",
    );
    expect((await readStoredSession(EMPTY_SESSION.ID))?.wizardStep).not.toBe(4);
  });

  /** Rows and files are staged only by the parse; a deep PATCH that replaced them would silently drop or forge spend under review. */
  it("keeps the staged rows and files when a session PATCH carries them", async () => {
    const started = await api.startImport(SCOTIA_CARDS.DEEP_PATCH.ID, [
      SMALL_FILE,
    ]);
    const sessionId = String(started.data.ID);
    const rowsBefore = await readStoredSessionRows(sessionId);

    await api.patchSession(sessionId, { wizardStep: 3, rows: [], files: [] });

    const files = await api.readCollection(
      `ImportSessions(${sessionId})/files`,
    );
    expect(rowsBefore.length).toBeGreaterThan(0);
    expect(await readStoredSessionRows(sessionId)).toEqual(rowsBefore);
    expect(files.data.value).toHaveLength(1);
  });

  /** An Excluded row is corrected by re-reading its file's line; a row with no file could never be corrected or traced back to its upload. */
  it("refuses a staged row that names no file", async () => {
    await seedSessions([FILELESS_ROW_SESSION]);

    const refusal = await insertStagedRow(FILELESS_ROW);

    expect(refusal).toMatch(/file_ID/);
  });

  /** A saved import is finished; moving its step would make it look resumable. */
  it("refuses a wizard step change on a saved session", async () => {
    const refused = await api.patchSession(SAVED_SESSION.ID, { wizardStep: 2 });

    expect(refused.status).toBe(409);
    expect(refused.code).toBe("ingestion.csv.sessionNotOpen");
  });

  /** The file text can run to megabytes and is only ever re-read server-side; sending it with every file read would bloat each page load. */
  it("keeps the file content off the files the page reads", async () => {
    const started = await api.startImport(SCOTIA_CARDS.COUNTS.ID, [SMALL_FILE]);

    const files = await api.readCollection(
      `ImportSessions(${String(started.data.ID)})/files`,
    );

    expect(files.data.value).toHaveLength(1);
    expect(files.data.value[0]).not.toHaveProperty("fileContent");
  });

  /** The wizard's card table reads every card; serving the ciphertext would ship card numbers, CVVs and expiry dates to the browser. */
  it("keeps the card's encrypted fields off the card list and a single card read", async () => {
    const cards = await api.readCollection("CardInstances");
    const card = await api.readCard(SCOTIA_CARDS.EMPTY.ID);

    expect(cards.status).toBe(200);
    expect(cards.data.value.length).toBeGreaterThan(0);
    expect(card.status).toBe(200);
    const leaked = [...cards.data.value, card.data].flatMap(served =>
      CARD_ENCRYPTED_FIELDS.filter(field => Object.hasOwn(served, field)),
    );

    expect(leaked).toEqual([]);
  });
});
