// Pins the CSV import session's served contract against SQLite: the $metadata
// members and bindings, the guards and side effects the page relies on, the
// label code lists, the session's calculated counts and the tables' columns.

import cds from "@sap/cds";

import {
  CODE_LIST_ENUMS,
  CODE_LISTS,
  DUPLICATE_TABLE_COLUMNS,
  HIDDEN_ROW_ELEMENTS,
  REEVALUATE_ENTITY_TARGETS,
  REEVALUATE_ROW_TARGETS,
  REEVALUATE_SOURCES,
  REMOVED_MEMBERS,
  ROW_ACTION_GUARDS,
  ROW_ACTION_SIDE_EFFECT_TARGETS,
  SESSION_ACTIONS,
  SESSION_LINE_ITEMS,
  STAGING_ROW_FILTERS,
  UNBOUND_OPERATIONS,
} from "../data/csvSessionContract.js";
import {
  COUNTS_BOOKED,
  COUNTS_IDS,
  COUNTS_SESSION,
  EMPTY_SESSION,
} from "../data/csvSessionSeeds.js";
import {
  bindTransactionService,
  buildSessionApi,
  seedBookedTransactions,
  seedSessionWorld,
  seedSessions,
} from "../support/csvSession.js";
import {
  annotationsOn,
  bindingsOf,
  boundActionAnnotationsOn,
  declaredMembersOf,
  lineItemColumnsOf,
  lineItemWidthTotalOf,
  pathOf,
  readEnumCodes,
  sideEffectPathsOf,
  typePropertyOf,
} from "../support/csvSessionMetadata.js";

const http = cds.test("serve", "--with-mocks", "--in-memory");
const api = buildSessionApi(http);

beforeAll(async () => {
  await bindTransactionService();
  await seedSessionWorld();
  await seedBookedTransactions([COUNTS_BOOKED]);
  await seedSessions([COUNTS_SESSION, EMPTY_SESSION]);
});

describe("$metadata", () => {
  /** The old actions took the whole file and every reviewed row from the client; left served, they are a second import path that skips the session. */
  it("no longer serves the parse-and-save actions or their types", () => {
    expect(declaredMembersOf(REMOVED_MEMBERS)).toEqual([]);
  });

  /** The page binds each action to the context it holds; an action bound elsewhere, or not at all, cannot be called from that table. */
  it("serves the operations unbound, on the staging rows or on the session as the page calls them", () => {
    for (const operation of UNBOUND_OPERATIONS) {
      expect(bindingsOf(operation)).toEqual(["unbound"]);
    }
    for (const action of Object.keys(ROW_ACTION_GUARDS)) {
      expect(bindingsOf(action)).toEqual(["ImportStagingRows"]);
    }
    for (const action of SESSION_ACTIONS) {
      expect(bindingsOf(action)).toEqual(["ImportSessions"]);
    }
  });

  /** The Decision and Import cells show the code list's name; without the text annotation they show "undecided" and "open". */
  it("gives the decision and the card's import state their code list's name", () => {
    expect(
      pathOf(
        annotationsOn("ImportStagingRows/duplicateDecision")["@Common.Text"],
      ),
    ).toBe("duplicateDecisionType/name");
    expect(
      pathOf(annotationsOn("CardInstances/openImportState")["@Common.Text"]),
    ).toBe("openImportStateType/name");
  });

  /** An inline action shown on a row it cannot act on is a button that only ever fails. */
  it("offers each row action under its guard", () => {
    for (const [action, guard] of Object.entries(ROW_ACTION_GUARDS)) {
      expect(
        pathOf(
          boundActionAnnotationsOn(action, "ImportStagingRows")[
            "@Core.OperationAvailable"
          ],
        ),
      ).toBe(guard);
    }
  });

  /** After a row action the counts and all three tables can change; without the refresh the badges and the progress bar go stale. */
  it("refreshes the session and its three row tables after each row action", () => {
    for (const action of Object.keys(ROW_ACTION_GUARDS)) {
      const sideEffects = boundActionAnnotationsOn(action, "ImportStagingRows")[
        "@Common.SideEffects"
      ];
      expect(sideEffectPathsOf(sideEffects, "TargetEntities")).toEqual(
        expect.arrayContaining([...ROW_ACTION_SIDE_EFFECT_TARGETS]),
      );
    }
  });

  /** An edit re-runs dedup and categorization on the server; the page only sees the new bucket and suggestion if it is told to re-read them. */
  it("re-reads a row's bucket, values and session after an edit of its date, amount, description or card", () => {
    const sideEffects =
      annotationsOn("ImportStagingRows")["@Common.SideEffects#Reevaluate"];

    expect(sideEffectPathsOf(sideEffects, "SourceProperties")).toEqual(
      expect.arrayContaining([...REEVALUATE_SOURCES]),
    );
    expect(sideEffectPathsOf(sideEffects, "TargetProperties")).toEqual(
      expect.arrayContaining([...REEVALUATE_ROW_TARGETS]),
    );
    expect(sideEffectPathsOf(sideEffects, "TargetEntities")).toEqual(
      expect.arrayContaining([...REEVALUATE_ENTITY_TARGETS]),
    );
  });

  /** Sessions and rows are created only by parsing and removed only by discard or save, and the state moves only through those actions; a writable path would skip the parse or the booking. */
  it("declares the session's state read-only and the sessions and rows neither insertable nor deletable", () => {
    expect(annotationsOn("ImportSessions/state")["@Core.Computed"]).toBe(true);
    for (const entitySet of ["ImportSessions", "ImportStagingRows"]) {
      const capabilities = annotationsOn(`EntityContainer/${entitySet}`);
      expect(capabilities["@Capabilities.InsertRestrictions"]).toEqual({
        Insertable: false,
      });
      expect(capabilities["@Capabilities.DeleteRestrictions"]).toEqual({
        Deletable: false,
      });
    }
  });

  /** The post-import summary lists the vendors created during the review; the field must exist for the strip to read. */
  it("returns the new vendors' names in the save summary", () => {
    expect(typePropertyOf("CsvImportSummary", "newVendorNames")).toMatchObject({
      $Collection: true,
    });
  });
});

describe("the label code lists", () => {
  /** Each state, bucket and decision shows a name a person reads; a missing or renamed code shows the raw value. */
  it("serves exactly the seeded codes and names", async () => {
    for (const [entitySet, expected] of Object.entries(CODE_LISTS)) {
      const read = await api.readCollection(`${entitySet}?$select=code,name`);
      expect(
        Object.fromEntries(
          read.data.value.map(entry => [entry.code, entry.name]),
        ),
      ).toEqual(expected);
    }
  });

  /** A code added to the enum without a seeded row shows its raw value in the Decision and bucket cells; the hand-copied list cannot see that drift. */
  it("seeds a name for every code its enum declares", async () => {
    for (const [entitySet, enumType] of Object.entries(CODE_LIST_ENUMS)) {
      const read = await api.readCollection(`${entitySet}?$select=code`);
      const served = read.data.value.map(entry => String(entry.code)).sort();

      expect({ entitySet, codes: served }).toEqual({
        entitySet,
        codes: readEnumCodes(enumType),
      });
    }
  });

  /** The text associations are what the Criticality columns and the Import cell display through. */
  it("joins each row and session to its code list's name", async () => {
    const duplicate = await api.readRow(
      COUNTS_IDS.SKIPPED,
      "?$expand=bucketType,duplicateDecisionType",
    );
    const session = await api.readSession(
      COUNTS_SESSION.ID,
      "?$expand=stateType",
    );

    expect(duplicate.data).toMatchObject({
      bucketType: expect.objectContaining({ name: "Potential Duplicate" }),
      duplicateDecisionType: expect.objectContaining({ name: "Skip" }),
    });
    expect(session.data).toMatchObject({
      stateType: expect.objectContaining({ name: "In Progress" }),
    });
  });

  /** A new Purchase Type needs its mandatory category, picked from this list in the create dialog. */
  it("serves the purchase categories for the create dialog", async () => {
    const categories = await api.readCollection(
      "PurchaseCategories?$select=ID,name",
    );

    expect(categories.status).toBe(200);
    expect(categories.data.value.length).toBeGreaterThan(0);
  });
});

describe("the session's counts", () => {
  /** Every badge, the progress bar and the Step 3 figures read these counts; computed anywhere else they drift from what the save imports. */
  it("counts the review, then follows a clear", async () => {
    const query =
      "?$select=newCount,clearedCount,clearedAmount,progressPercent,duplicateCount,undecidedDuplicateCount,duplicatesSkippedCount,excludedCount,toImportCount,pendingSkippedCount";
    const before = await api.readSession(COUNTS_SESSION.ID, query);

    await api.rowAction(COUNTS_IDS.TO_CLEAR, "clear");

    const after = await api.readSession(COUNTS_SESSION.ID, query);
    expect(before.data).toMatchObject({
      newCount: 3,
      clearedCount: 1,
      clearedAmount: -25,
      progressPercent: 33,
      duplicateCount: 2,
      undecidedDuplicateCount: 0,
      duplicatesSkippedCount: 1,
      excludedCount: 1,
      toImportCount: 2,
      pendingSkippedCount: 4,
    });
    expect(after.data).toMatchObject({
      clearedCount: 2,
      clearedAmount: -35,
      progressPercent: 67,
      toImportCount: 3,
    });
  });

  /** A session with nothing in it must read zero, not null, or the progress bar and the totals render empty. */
  it("reads zero for an empty session", async () => {
    const empty = await api.readSession(
      EMPTY_SESSION.ID,
      "?$select=newCount,clearedCount,clearedAmount,progressPercent,toImportCount,pendingSkippedCount",
    );

    expect(empty.data).toMatchObject({
      newCount: 0,
      clearedCount: 0,
      clearedAmount: 0,
      progressPercent: 0,
      toImportCount: 0,
      pendingSkippedCount: 0,
    });
  });
});

describe("the review tables' annotations", () => {
  /** Column widths that do not total 100% leave a gap or push the last column off screen. */
  it("declares widths totalling 100% on every table", () => {
    for (const { TARGET, QUALIFIER } of SESSION_LINE_ITEMS) {
      expect({
        table: QUALIFIER,
        total: lineItemWidthTotalOf(TARGET, QUALIFIER),
      }).toEqual({
        table: QUALIFIER,
        total: 100,
      });
    }
  });

  /** The side-by-side review compares the CSV row and the booked charge left to right; another order hides the difference the user is looking for. */
  it("lays out the duplicates table CSV side, booked side, decision, then the actions", () => {
    expect(lineItemColumnsOf("ImportStagingRows", "Duplicate")).toEqual([
      ...DUPLICATE_TABLE_COLUMNS,
    ]);
  });

  /** Filters match the columns a user scans by: date, description, amount. */
  it("filters the rows by date, description and amount", () => {
    expect(
      (
        (annotationsOn("ImportStagingRows")["@UI.SelectionFields"] as
          unknown[] | undefined) ?? []
      ).map(pathOf),
    ).toEqual([...STAGING_ROW_FILTERS]);
  });

  /** Flags, guards and colours drive the page but mean nothing to read; shown in the column picker they clutter every table. */
  it("hides the key, the flags, the guards and the colours", () => {
    for (const element of HIDDEN_ROW_ELEMENTS) {
      expect({
        element,
        hidden: annotationsOn(`ImportStagingRows/${element}`)["@UI.Hidden"],
      }).toEqual({
        element,
        hidden: true,
      });
    }
  });
});
