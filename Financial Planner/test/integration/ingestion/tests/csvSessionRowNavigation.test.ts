// Edits a staged row through its session's New-rows navigation over OData
// against SQLite, the path the wizard's New table writes by.

import cds from "@sap/cds";

import {
  REEVALUATE_BOOKED,
  REEVALUATE_IDS,
  REEVALUATE_SESSION,
} from "../data/csvSessionSeeds.js";
import { CINEPLEX_VENDOR } from "../data/csvSessionWorld.js";
import {
  bindTransactionService,
  readStoredRow,
  seedBookedTransactions,
  seedSessionWorld,
  seedSessions,
} from "../support/csvSession.js";
import { patchNewRowOfSession } from "../support/csvSessionNavigation.js";

const http = cds.test("serve", "--with-mocks", "--in-memory");

beforeAll(async () => {
  await bindTransactionService();
  await seedSessionWorld();
  await seedBookedTransactions([REEVALUATE_BOOKED]);
  await seedSessions([REEVALUATE_SESSION]);
});

describe("editing a New row through its session", () => {
  /** The review table writes through the session; refusing the key the navigation carries would make every New row read-only on the page. */
  it("stores the value and flags it as set by the user", async () => {
    const status = await patchNewRowOfSession(
      http,
      REEVALUATE_IDS.SESSION,
      REEVALUATE_IDS.FLAGS,
      {
        vendor_ID: CINEPLEX_VENDOR.ID,
      },
    );

    expect(status).toBe(200);
    expect(await readStoredRow(REEVALUATE_IDS.FLAGS)).toMatchObject({
      vendor_ID: CINEPLEX_VENDOR.ID,
      vendorUserSet: true,
    });
  });
});
