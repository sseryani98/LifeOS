// CSV import storyline over OData: upload an export, clear and save it, upload
// the same export again. Proves what save books is what the next start matches,
// so a repeated or overlapping export never double-counts spend.

import cds from "@sap/cds";

import { REUPLOAD_FILE } from "../ingestion/data/csvSessionFiles.js";
import { SCOTIA_CARDS } from "../ingestion/data/csvSessionWorld.js";
import {
  bindTransactionService,
  buildSessionApi,
  clearRemainingRows,
  readStoredSessionRows,
  readTransactionsOfCards,
  seedSessionWorld,
} from "../ingestion/support/csvSession.js";

const http = cds.test("serve", "--with-mocks", "--in-memory");
const api = buildSessionApi(http);

beforeAll(async () => {
  await bindTransactionService();
  await seedSessionWorld();
});

describe("CSV import re-upload journey", () => {
  /** Each tier stages its own duplicate; only a real save followed by a real start catches drift between what save books and what dedup matches, which would re-import every row. */
  it("stages every saved row as a potential duplicate when the same export is uploaded again", async () => {
    const first = await api.startImport(SCOTIA_CARDS.REUPLOAD.ID, [REUPLOAD_FILE]);
    const firstRows = await readStoredSessionRows(String(first.data.ID));
    await clearRemainingRows(api, String(first.data.ID));
    const summary = await api.sessionAction(String(first.data.ID), "save");
    const savedIds = (await readTransactionsOfCards([SCOTIA_CARDS.REUPLOAD.ID])).map(transaction => transaction.ID);

    const second = await api.startImport(SCOTIA_CARDS.REUPLOAD.ID, [REUPLOAD_FILE]);

    const secondRows = await readStoredSessionRows(String(second.data.ID));
    expect(firstRows.map(row => row.bucket)).toEqual(["new", "new"]);
    expect(summary.data.transactionCount).toBe(2);
    expect(second.status).toBe(200);
    expect(secondRows.map(row => row.bucket)).toEqual(["duplicate", "duplicate"]);
    expect(secondRows.map(row => row.matchedTransaction_ID).sort()).toEqual([...savedIds].sort());
  });
});
