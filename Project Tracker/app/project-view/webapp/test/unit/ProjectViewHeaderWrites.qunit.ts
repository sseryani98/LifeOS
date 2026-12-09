/// <reference types="qunit" />
import { HEADER_FORM, SPRINT_PLANNING } from "com/lifeos/projecttracker/projectview/model/constants";

import { HEADER_MESSAGE, HEADER_WRITE } from "../data/constants";
import { buildDialogPress, buildWriteHarness } from "../support/headerWriteFakes";
import { flushPromises } from "../support/projectViewFakes";

const state: { restore: () => void } = { restore: () => undefined };

QUnit.module("ProjectView header writes", hooks => {
  hooks.afterEach(() => {
    state.restore();
  });

  QUnit.module("opening the dialogs", () => {
    /** A reopened narrative dialog must start from defaults, not the last entry typed. */
    QUnit.test("opens the narrative dialog on fresh defaults", async assert => {
      const harness = buildWriteHarness(HEADER_WRITE.FOCUS_TEXT, null);
      state.restore = harness.restore;
      harness.controller.onButtonAddNarrativeEntryPress();

      assert.strictEqual(harness.opened[0].fragment, HEADER_FORM.NARRATIVE_FRAGMENT);
      assert.strictEqual(harness.opened[0].model, HEADER_FORM.MODEL);
      assert.deepEqual(harness.opened[0].data, HEADER_FORM.NARRATIVE_DEFAULTS);
      assert.notStrictEqual(harness.opened[0].data, HEADER_FORM.NARRATIVE_DEFAULTS);
    });

    /** A reopened completion dialog must not carry the previous commit and tag. */
    QUnit.test("opens the completion dialog on fresh defaults", async assert => {
      const harness = buildWriteHarness(HEADER_WRITE.FOCUS_TEXT, null);
      state.restore = harness.restore;
      harness.controller.onButtonCompleteInitiativePress();

      assert.strictEqual(harness.opened[0].fragment, HEADER_FORM.COMPLETION_FRAGMENT);
      assert.deepEqual(harness.opened[0].data, HEADER_FORM.COMPLETION_DEFAULTS);
      assert.notStrictEqual(harness.opened[0].data, HEADER_FORM.COMPLETION_DEFAULTS);
    });

    /** Cancel must close whichever dialog is open, planning included, and write nothing. */
    QUnit.test("cancel closes every page dialog without writing", async assert => {
      const harness = buildWriteHarness(HEADER_WRITE.FOCUS_TEXT, null);
      state.restore = harness.restore;
      harness.controller.onButtonCancelDialogPress();
      await flushPromises();

      assert.deepEqual(harness.closed, [...HEADER_FORM.DIALOG_IDS, SPRINT_PLANNING.DIALOG_ID]);
      assert.deepEqual(harness.calls, []);
    });
  });

  QUnit.module("when the server accepts the write", () => {
    /** Save Focus must send the text edited in place, then confirm and close. */
    QUnit.test("saves the focus held on the page row", async assert => {
      const harness = buildWriteHarness(HEADER_WRITE.FOCUS_TEXT, null);
      state.restore = harness.restore;
      harness.controller.onButtonSaveFocusPress();
      await flushPromises();

      assert.deepEqual(harness.calls, [["saveFocus", HEADER_WRITE.FOCUS_TEXT]]);
      assert.deepEqual(harness.toasts, [HEADER_MESSAGE.SAVED]);
      assert.deepEqual(harness.closed, [...HEADER_FORM.DIALOG_IDS, SPRINT_PLANNING.DIALOG_ID]);
      assert.deepEqual(harness.warnings, []);
    });

    /** The completion must carry the dialog's git facts, read off its own model. */
    QUnit.test("completes the sprint with the dialog's commit and tag", async assert => {
      const harness = buildWriteHarness(HEADER_WRITE.FOCUS_TEXT, null);
      state.restore = harness.restore;
      harness.controller.onButtonSubmitCompletionPress(
        buildDialogPress({ mergeCommit: HEADER_WRITE.MERGE_COMMIT, tag: HEADER_WRITE.TAG }) as never,
      );
      await flushPromises();

      assert.deepEqual(harness.calls, [
        ["complete", HEADER_WRITE.MERGE_COMMIT, HEADER_WRITE.TAG],
      ]);
      assert.deepEqual(harness.toasts, [HEADER_MESSAGE.SAVED]);
    });

    /** The entry must carry the kind and text the dialog holds. */
    QUnit.test("writes the dialog's narrative entry", async assert => {
      const harness = buildWriteHarness(HEADER_WRITE.FOCUS_TEXT, null);
      state.restore = harness.restore;
      harness.controller.onButtonSubmitNarrativeEntryPress(
        buildDialogPress({
          kind: HEADER_WRITE.NARRATIVE_KIND,
          text: HEADER_WRITE.NARRATIVE_TEXT,
        }) as never,
      );
      await flushPromises();

      assert.deepEqual(harness.calls, [
        ["addNarrativeEntry", HEADER_WRITE.NARRATIVE_KIND, HEADER_WRITE.NARRATIVE_TEXT],
      ]);
      assert.deepEqual(harness.toasts, [HEADER_MESSAGE.SAVED]);
    });
  });

  QUnit.module("when the server refuses the write", () => {
    /** A refusal must say why and leave the dialog open so the user can correct it; nothing is confirmed. */
    QUnit.test("warns with the reason and keeps the dialog open", async assert => {
      const harness = buildWriteHarness(HEADER_WRITE.FOCUS_TEXT, HEADER_WRITE.REFUSAL);
      state.restore = harness.restore;
      harness.controller.onButtonSubmitCompletionPress(
        buildDialogPress({ mergeCommit: HEADER_WRITE.MERGE_COMMIT, tag: HEADER_WRITE.TAG }) as never,
      );
      await flushPromises();

      assert.deepEqual(harness.warnings, [
        `${HEADER_MESSAGE.REFUSED}:${HEADER_WRITE.REFUSAL}`,
      ]);
      assert.deepEqual(harness.toasts, []);
      assert.deepEqual(harness.closed, []);
    });
  });
});
