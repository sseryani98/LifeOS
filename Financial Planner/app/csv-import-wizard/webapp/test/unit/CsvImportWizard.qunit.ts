/// <reference types="qunit" />
import type { Button$PressEvent } from "sap/m/Button";

import {
  CARD_INSTANCE_ID,
  CREATE_DIALOG_STATE,
  CSV_FILE,
  IMPORT_SUMMARY,
  IMPORT_SUMMARY_NO_VENDORS,
  OPEN_SESSION_REF,
  SELECTED_ROW_IDS,
  SERVICE_FAILURE,
} from "../data/constants";
import {
  buildFileChangeEvent,
  buildReadableFile,
  buildSelectionEvent,
  buildUnreadableFile,
  buildWizardHarness,
  flushPromises,
  waitUntil,
} from "../support/wizardFakes";
import type { WizardHarness } from "../support/types";

const state: { harness: WizardHarness } = {
  harness: undefined as unknown as WizardHarness,
};

QUnit.module("CsvImportWizard — the card's import is gone before Resume or Discard", hooks => {
  hooks.beforeEach(() => {
    state.harness = buildWizardHarness(null);
  });
  hooks.afterEach(() => {
    state.harness.restore();
  });

  /** An import saved or discarded in another tab must not bind the page to a missing session. */
  QUnit.test("warns and binds nothing on Resume", async assert => {
    state.harness.controller.onButtonResumeImportPress();
    await flushPromises();
    assert.deepEqual(state.harness.calls.warnings, [["msgImportGone", undefined]]);
    assert.deepEqual(state.harness.calls.boundSessions, []);
  });

  /** Discarding an import that is already gone must say so, not report a TypeError as a refusal. */
  QUnit.test("warns and discards nothing on Discard", async assert => {
    state.harness.controller.onButtonDiscardImportPress();
    await flushPromises();
    assert.deepEqual(state.harness.calls.warnings, [["msgImportGone", undefined]]);
    assert.strictEqual(state.harness.calls.deletedImports, 0);
    assert.deepEqual(state.harness.calls.toasts, []);
  });
});

QUnit.module("CsvImportWizard — Discard on the card's open import", hooks => {
  hooks.beforeEach(() => {
    state.harness = buildWizardHarness(OPEN_SESSION_REF);
  });
  hooks.afterEach(() => {
    state.harness.restore();
  });

  /** Discard deletes the open session and clears the card's resume offer, or Step 1 stays blocked. */
  QUnit.test("discards the open import and clears the resume offer", async assert => {
    state.harness.controller.onButtonDiscardImportPress();
    await flushPromises();
    assert.deepEqual(state.harness.calls.boundSessions, [OPEN_SESSION_REF.ID]);
    assert.strictEqual(state.harness.calls.deletedImports, 1);
    assert.strictEqual(state.harness.readUiProperty("/openImport"), false);
    assert.deepEqual(state.harness.calls.toasts, ["msgImportDiscarded"]);
  });
});

QUnit.module("CsvImportWizard — Save", hooks => {
  hooks.beforeEach(() => {
    state.harness = buildWizardHarness(null);
  });
  hooks.afterEach(() => {
    state.harness.restore();
  });

  /** The post-import summary is the only place the user sees what was booked, so each figure must land in its own slot, the total to the cent. */
  QUnit.test("shows the saved import's count, total, top vendor and new vendors", async assert => {
    state.harness.stubSaveSummary(IMPORT_SUMMARY);
    state.harness.controller.onButtonSaveImportPress();
    await flushPromises();
    assert.deepEqual(state.harness.readUiProperty("/summary"), {
      transactionCount: 3,
      totalAmount: "-55.00",
      topVendorName: "Amazon",
      newVendorNames: "Corner Cafe",
    });
    assert.deepEqual(state.harness.calls.toasts, ["msgImportComplete"]);
    assert.deepEqual(state.harness.calls.warnings, []);
  });

  /** An import that matched and created no vendor must read as a dash, never a blank or "null" in the summary sentence. */
  QUnit.test("shows a dash for the top vendor and new vendors when the import has none", async assert => {
    state.harness.stubSaveSummary(IMPORT_SUMMARY_NO_VENDORS);
    state.harness.controller.onButtonSaveImportPress();
    await flushPromises();
    assert.deepEqual(state.harness.readUiProperty("/summary"), {
      transactionCount: 2,
      totalAmount: "-55.40",
      topVendorName: "—",
      newVendorNames: "—",
    });
    assert.deepEqual(state.harness.calls.warnings, []);
  });
});

QUnit.module("CsvImportWizard — picking files", hooks => {
  hooks.beforeEach(() => {
    state.harness = buildWizardHarness(null);
  });
  hooks.afterEach(() => {
    state.harness.restore();
  });

  /** The start sends every uploaded file in upload order, so a second pick must add to the first, never replace it. */
  QUnit.test("adds a second pick after the first and lists both names in order", async assert => {
    state.harness.controller.onFileUploaderChange(buildFileChangeEvent([buildReadableFile(CSV_FILE.JANUARY)]));
    await waitUntil(() => (state.harness.readUiProperty("/files") as unknown[]).length === 1);
    state.harness.controller.onFileUploaderChange(buildFileChangeEvent([buildReadableFile(CSV_FILE.FEBRUARY)]));
    await waitUntil(() => (state.harness.readUiProperty("/files") as unknown[]).length === 2);
    assert.deepEqual(state.harness.readUiProperty("/files"), [
      { name: CSV_FILE.JANUARY.name, content: CSV_FILE.JANUARY.content },
      { name: CSV_FILE.FEBRUARY.name, content: CSV_FILE.FEBRUARY.content },
    ]);
    assert.strictEqual(state.harness.readUiProperty("/fileNames"), "scotia-2026-01.csv, scotia-2026-02.csv");
  });

  /** A pick with one unreadable file must add none of its files, or the import would silently miss that file's rows. */
  QUnit.test("adds nothing from a pick holding an unreadable file and says so", async assert => {
    state.harness.controller.onFileUploaderChange(buildFileChangeEvent([buildReadableFile(CSV_FILE.JANUARY)]));
    await waitUntil(() => (state.harness.readUiProperty("/files") as unknown[]).length === 1);
    state.harness.controller.onFileUploaderChange(
      buildFileChangeEvent([buildReadableFile(CSV_FILE.FEBRUARY), buildUnreadableFile(CSV_FILE.UNREADABLE_NAME)]),
    );
    await waitUntil(() => state.harness.calls.errors.length > 0);
    assert.deepEqual(state.harness.calls.errors, ["msgFileUnreadable"]);
    assert.deepEqual(state.harness.readUiProperty("/files"), [
      { name: CSV_FILE.JANUARY.name, content: CSV_FILE.JANUARY.content },
    ]);
    assert.strictEqual(state.harness.readUiProperty("/fileNames"), "scotia-2026-01.csv");
  });
});

QUnit.module("CsvImportWizard — editing a row of the resumed import", hooks => {
  hooks.beforeEach(() => {
    state.harness = buildWizardHarness(OPEN_SESSION_REF);
  });
  hooks.afterEach(() => {
    state.harness.restore();
  });

  /** The server re-evaluates an edited row and may move it to the duplicates, so a card or value edit must re-read the bound session. */
  QUnit.test("re-reads the resumed session after a card change and after a value edit", async assert => {
    state.harness.controller.onButtonResumeImportPress();
    await flushPromises();
    state.harness.controller.onComboBoxCardChange();
    state.harness.controller.onInputRowValueChange();
    assert.deepEqual(state.harness.calls.refreshedSessions, [OPEN_SESSION_REF.ID, OPEN_SESSION_REF.ID]);
  });
});

QUnit.module("CsvImportWizard — the server refuses an action", hooks => {
  hooks.beforeEach(() => {
    state.harness = buildWizardHarness(null);
  });
  hooks.afterEach(() => {
    state.harness.restore();
  });

  /** A started session must bind the page and open the review, or Parse & Review strands the user on Step 1. */
  QUnit.test("opens the started session on Parse & Review", async assert => {
    state.harness.stubStartOutcome(OPEN_SESSION_REF);
    state.harness.controller.onTableImportCardsSelectionChange(buildSelectionEvent([CARD_INSTANCE_ID.SCOTIA_GOLD]));
    state.harness.controller.onButtonParseReviewPress();
    await flushPromises();
    assert.deepEqual(state.harness.calls.startedCards, [CARD_INSTANCE_ID.SCOTIA_GOLD]);
    assert.deepEqual(state.harness.calls.boundSessions, [OPEN_SESSION_REF.ID]);
    assert.deepEqual(state.harness.calls.warnings, []);
  });

  /** A refused start (the card already has an import open) must reach the user and leave the page unbound on Step 1. */
  QUnit.test("warns with the server's reason and binds nothing when Parse & Review is refused", async assert => {
    state.harness.stubStartOutcome(new Error(SERVICE_FAILURE.SESSION_OPEN));
    state.harness.controller.onTableImportCardsSelectionChange(buildSelectionEvent([CARD_INSTANCE_ID.SCOTIA_GOLD]));
    state.harness.controller.onButtonParseReviewPress();
    await flushPromises();
    assert.deepEqual(state.harness.calls.startedCards, [CARD_INSTANCE_ID.SCOTIA_GOLD]);
    assert.deepEqual(state.harness.calls.warnings, [["msgRefused", [SERVICE_FAILURE.SESSION_OPEN]]]);
    assert.deepEqual(state.harness.calls.boundSessions, []);
  });

  /** A refused Apply copies nothing on the server, so the user must be told why rather than see the rows unchanged. */
  QUnit.test("warns with the server's reason when Apply to Selected is refused", async assert => {
    state.harness.stubApplyOutcome(new Error(SERVICE_FAILURE.ROW_NOT_AVAILABLE));
    state.harness.controller.onTableNewRowsSelectionChange(buildSelectionEvent(SELECTED_ROW_IDS));
    state.harness.controller.onActionApplySelectedPress();
    await flushPromises();
    assert.deepEqual(state.harness.calls.appliedRows, [[...SELECTED_ROW_IDS]]);
    assert.deepEqual(state.harness.calls.warnings, [["msgRefused", [SERVICE_FAILURE.ROW_NOT_AVAILABLE]]]);
  });

  /** A refused create made nothing, so the dialog must stay open with an error, never close on a success toast. */
  QUnit.test("keeps the create dialog open and reports the failure when the create is refused", async assert => {
    state.harness.stubCreateDialogState({ ...CREATE_DIALOG_STATE.VENDOR });
    state.harness.stubCreateOutcome(new Error(SERVICE_FAILURE.VENDOR_NAME_TAKEN));
    state.harness.controller.onButtonConfirmCreatePress({} as Button$PressEvent);
    await flushPromises();
    assert.deepEqual(state.harness.calls.createdReferences, [
      [CREATE_DIALOG_STATE.VENDOR.entitySet, CREATE_DIALOG_STATE.VENDOR.name, undefined],
    ]);
    assert.deepEqual(state.harness.calls.errors, ["msgReferenceCreateFailed"]);
    assert.deepEqual(state.harness.calls.toasts, []);
    assert.deepEqual(state.harness.calls.closedDialogs, []);
  });

  /** The refusal test above only means something if a create the server accepts does close the dialog with a toast. */
  QUnit.test("closes the create dialog with a toast when the create succeeds", async assert => {
    state.harness.stubCreateDialogState({ ...CREATE_DIALOG_STATE.VENDOR });
    state.harness.stubCreateOutcome();
    state.harness.controller.onButtonConfirmCreatePress({} as Button$PressEvent);
    await flushPromises();
    assert.deepEqual(state.harness.calls.toasts, ["msgReferenceCreated"]);
    assert.deepEqual(state.harness.calls.closedDialogs, ["idCreateReferenceDialog"]);
    assert.deepEqual(state.harness.calls.errors, []);
  });
});
