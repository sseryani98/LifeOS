/// <reference types="qunit" />
import CsvImportWizardService from "com/financialplanner/csvimportwizard/model/CsvImportWizardService";

import {
  CARD_INSTANCE_ID,
  CREATED_REFERENCE,
  CSV_FILE,
  IMPORT_SUMMARY,
  ODATA_PATH,
  PURCHASE_CATEGORY_ID,
  REFERENCE_NAME,
  SERVICE_FAILURE,
  SESSION_ID,
  SESSION_PATH,
  SESSION_ROWS,
  STAGING_ROW_ID,
  STARTED_SESSION,
  WIZARD_STEP,
} from "../data/constants";
import {
  buildFakeODataModel,
  buildFakeSessionContext,
  buildRowContext,
} from "../support/odataModelFakes";

QUnit.module("CsvImportWizardService — startImport", () => {
  /** The server builds the session from the card and every uploaded file, so each file must travel whole and in upload order. */
  QUnit.test("invokes startCsvImport once with the card and every file in upload order", async assert => {
    const fake = buildFakeODataModel();
    fake.stubAnswer(ODATA_PATH.START, STARTED_SESSION);
    await new CsvImportWizardService(fake.model).startImport(CARD_INSTANCE_ID.SCOTIA_GOLD, [
      CSV_FILE.JANUARY,
      CSV_FILE.FEBRUARY,
    ]);
    assert.deepEqual(
      fake.operations.map(operation => [operation.path, operation.invokeCount, operation.parameters]),
      [
        [
          "/startCsvImport(...)",
          1,
          {
            cardInstance_ID: CARD_INSTANCE_ID.SCOTIA_GOLD,
            files: [
              { fileName: CSV_FILE.JANUARY.name, fileContent: CSV_FILE.JANUARY.content },
              { fileName: CSV_FILE.FEBRUARY.name, fileContent: CSV_FILE.FEBRUARY.content },
            ],
          },
        ],
      ],
    );
  });

  /** The page binds to the session the server created and opens the step it was created at. */
  QUnit.test("resolves with the new session's id and wizard step", async assert => {
    const fake = buildFakeODataModel();
    fake.stubAnswer(ODATA_PATH.START, STARTED_SESSION);
    const session = await new CsvImportWizardService(fake.model).startImport(
      CARD_INSTANCE_ID.SCOTIA_GOLD,
      [CSV_FILE.JANUARY],
    );
    assert.strictEqual(session.ID, SESSION_ID.STARTED);
    assert.strictEqual(session.wizardStep, 2);
  });

  /** A refused start (a session already open, no format config) must reach the page, which then stays on step 1. */
  QUnit.test("rejects when the server refuses the start", async assert => {
    const fake = buildFakeODataModel();
    fake.stubFailure(ODATA_PATH.START, SERVICE_FAILURE.SESSION_OPEN);
    const outcome = await new CsvImportWizardService(fake.model)
      .startImport(CARD_INSTANCE_ID.SCOTIA_GOLD, [CSV_FILE.JANUARY])
      .then(
        () => "resolved",
        (error: Error) => error.message,
      );
    assert.strictEqual(outcome, "This card already has an import in progress");
  });
});

QUnit.module("CsvImportWizardService — findOpenSession", () => {
  /** Resume must bind the selected card's open session — never its saved one, never another card's. */
  QUnit.test("finds the selected card's open session and its wizard step", async assert => {
    const fake = buildFakeODataModel();
    fake.stubEntities(ODATA_PATH.IMPORT_SESSIONS, SESSION_ROWS.STORED);
    const session = await new CsvImportWizardService(fake.model).findOpenSession(
      CARD_INSTANCE_ID.SCOTIA_GOLD,
    );
    assert.strictEqual(session?.ID, SESSION_ID.SCOTIA_OPEN);
    assert.strictEqual(session?.wizardStep, 3);
  });

  /** A card whose imports were all saved has nothing to resume, so the page starts a new import. */
  QUnit.test("resolves null when the card has no open session", async assert => {
    const fake = buildFakeODataModel();
    fake.stubEntities(ODATA_PATH.IMPORT_SESSIONS, SESSION_ROWS.STORED);
    const session = await new CsvImportWizardService(fake.model).findOpenSession(
      CARD_INSTANCE_ID.VISA_INFINITE,
    );
    assert.strictEqual(session, null);
  });
});

QUnit.module("CsvImportWizardService — updateWizardStep", () => {
  /** A resumed import reopens at the step it was left on, so every step change is written to the session. */
  QUnit.test("writes the step to the bound session's wizardStep", async assert => {
    const fake = buildFakeODataModel();
    const session = buildFakeSessionContext(fake, SESSION_PATH.SCOTIA_OPEN);
    await new CsvImportWizardService(fake.model).updateWizardStep(session.context, WIZARD_STEP.SAVE);
    assert.deepEqual(session.propertyWrites, [["wizardStep", 3]]);
  });
});

QUnit.module("CsvImportWizardService — refreshReview", () => {
  /** An edited row can move to the duplicates, so the counts and both row tables must re-read, not the session alone. */
  QUnit.test("re-reads the session's counts, New rows and duplicate rows", async assert => {
    const fake = buildFakeODataModel();
    const session = buildFakeSessionContext(fake, SESSION_PATH.SCOTIA_OPEN);
    await new CsvImportWizardService(fake.model).refreshReview(session.context);
    assert.deepEqual(session.sideEffectRequests, [["*", "newRows", "duplicateRows"]]);
  });
});

QUnit.module("CsvImportWizardService — deleteImport", () => {
  /** Discard deletes the open session server-side, so the action must be bound to that session and nothing else. */
  QUnit.test("invokes discard once, bound to the session", async assert => {
    const fake = buildFakeODataModel();
    const session = buildFakeSessionContext(fake, SESSION_PATH.SCOTIA_OPEN);
    await new CsvImportWizardService(fake.model).deleteImport(session.context);
    assert.deepEqual(
      fake.operations.map(operation => [operation.path, operation.parent, operation.invokeCount]),
      [["TransactionService.discard(...)", session.context, 1]],
    );
  });
});

QUnit.module("CsvImportWizardService — saveImport", () => {
  /** Save imports what the session holds, so the action must be bound to the session and take no row payload. */
  QUnit.test("invokes save once, bound to the session, with no parameters", async assert => {
    const fake = buildFakeODataModel();
    const session = buildFakeSessionContext(fake, SESSION_PATH.SCOTIA_OPEN);
    fake.stubAnswer(ODATA_PATH.SAVE, IMPORT_SUMMARY);
    await new CsvImportWizardService(fake.model).saveImport(session.context);
    assert.deepEqual(
      fake.operations.map(operation => [
        operation.path,
        operation.parent,
        operation.invokeCount,
        operation.parameters,
      ]),
      [["TransactionService.save(...)", session.context, 1, {}]],
    );
  });

  /** The post-import summary shows the count, total, top vendor and the vendors created during the review. */
  QUnit.test("resolves with the import summary, new vendor names included", async assert => {
    const fake = buildFakeODataModel();
    const session = buildFakeSessionContext(fake, SESSION_PATH.SCOTIA_OPEN);
    fake.stubAnswer(ODATA_PATH.SAVE, IMPORT_SUMMARY);
    const summary = await new CsvImportWizardService(fake.model).saveImport(session.context);
    assert.strictEqual(summary.transactionCount, 3);
    assert.strictEqual(summary.totalAmount, -55);
    assert.strictEqual(summary.topVendorName, "Amazon");
    assert.deepEqual(summary.newVendorNames, ["Corner Cafe"]);
  });

  /** The card table's Import cell and the transaction lists must show the saved import, so the model re-reads once it lands. */
  QUnit.test("refreshes the model after the save lands", async assert => {
    const fake = buildFakeODataModel();
    const session = buildFakeSessionContext(fake, SESSION_PATH.SCOTIA_OPEN);
    fake.stubAnswer(ODATA_PATH.SAVE, IMPORT_SUMMARY);
    await new CsvImportWizardService(fake.model).saveImport(session.context);
    assert.deepEqual(fake.events, ["invoke TransactionService.save(...)", "refresh model"]);
  });

  /** A save refused for undecided duplicates must reach the page with its message, never as an empty summary. */
  QUnit.test("rejects with the server's message when the save is refused", async assert => {
    const fake = buildFakeODataModel();
    const session = buildFakeSessionContext(fake, SESSION_PATH.SCOTIA_OPEN);
    fake.stubFailure(ODATA_PATH.SAVE, SERVICE_FAILURE.UNDECIDED_DUPLICATES);
    const outcome = await new CsvImportWizardService(fake.model).saveImport(session.context).then(
      () => "resolved",
      (error: Error) => error.message,
    );
    assert.strictEqual(outcome, "Decide 2 potential duplicates before saving");
  });
});

QUnit.module("CsvImportWizardService — applyCategorization", () => {
  /** The first selected row is the one whose vendor and categories the others take, so selection order decides source and targets. */
  QUnit.test("sends the first selected row as the source and the rest as targets", async assert => {
    const fake = buildFakeODataModel();
    const session = buildFakeSessionContext(fake, SESSION_PATH.SCOTIA_OPEN);
    await new CsvImportWizardService(fake.model).applyCategorization(session.context, [
      buildRowContext(ODATA_PATH.STAGING_ROWS, { ID: STAGING_ROW_ID.AMAZON_SECOND }),
      buildRowContext(ODATA_PATH.STAGING_ROWS, { ID: STAGING_ROW_ID.AMAZON_FIRST }),
      buildRowContext(ODATA_PATH.STAGING_ROWS, { ID: STAGING_ROW_ID.COFFEE }),
    ]);
    assert.deepEqual(
      fake.operations.map(operation => [operation.path, operation.invokeCount, operation.parameters]),
      [
        [
          "/applyCsvCategorization(...)",
          1,
          {
            sourceRow_ID: STAGING_ROW_ID.AMAZON_SECOND,
            targetRow_IDs: [STAGING_ROW_ID.AMAZON_FIRST, STAGING_ROW_ID.COFFEE],
          },
        ],
      ],
    );
  });

  /** The action declares no side effects, so the New table only shows the copied values if the session is re-read after it. */
  QUnit.test("refreshes the session after the action lands", async assert => {
    const fake = buildFakeODataModel();
    const session = buildFakeSessionContext(fake, SESSION_PATH.SCOTIA_OPEN);
    await new CsvImportWizardService(fake.model).applyCategorization(session.context, [
      buildRowContext(ODATA_PATH.STAGING_ROWS, { ID: STAGING_ROW_ID.AMAZON_FIRST }),
      buildRowContext(ODATA_PATH.STAGING_ROWS, { ID: STAGING_ROW_ID.COFFEE }),
    ]);
    assert.deepEqual(fake.events, ["invoke /applyCsvCategorization(...)", "refresh session"]);
  });
});

QUnit.module("CsvImportWizardService — createReference", () => {
  /** A new vendor needs only its name. */
  QUnit.test("creates a vendor from its name alone", async assert => {
    const fake = buildFakeODataModel();
    fake.stubAnswer(ODATA_PATH.VENDORS, CREATED_REFERENCE.VENDOR);
    const created = await new CsvImportWizardService(fake.model).createReference(
      ODATA_PATH.VENDORS,
      REFERENCE_NAME.VENDOR,
    );
    assert.deepEqual(fake.creates, [{ entitySet: "/Vendors", data: { name: "Amazon Marketplace" } }]);
    assert.deepEqual(created, CREATED_REFERENCE.VENDOR);
  });

  /** A purchase type cannot be stored without its category, so the chosen category travels with the name. */
  QUnit.test("creates a purchase type with its name and category", async assert => {
    const fake = buildFakeODataModel();
    fake.stubAnswer(ODATA_PATH.PURCHASE_TYPES, CREATED_REFERENCE.PURCHASE_TYPE);
    const created = await new CsvImportWizardService(fake.model).createReference(
      ODATA_PATH.PURCHASE_TYPES,
      REFERENCE_NAME.PURCHASE_TYPE,
      PURCHASE_CATEGORY_ID.SHOPPING,
    );
    assert.deepEqual(fake.creates, [
      {
        entitySet: "/PurchaseTypes",
        data: { name: "Online Marketplace", category_ID: PURCHASE_CATEGORY_ID.SHOPPING },
      },
    ]);
    assert.deepEqual(created, CREATED_REFERENCE.PURCHASE_TYPE);
  });
});
