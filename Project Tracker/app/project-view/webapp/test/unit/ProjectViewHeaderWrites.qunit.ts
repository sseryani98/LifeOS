/// <reference types="qunit" />
import {
  COMPLETION_INPUT,
  PAGE_DIALOG,
  PLANNING_FAILURE,
  SERVER_REFUSAL,
} from "../data/constants";
import { flushPendingWork } from "../support/pageControllerFakes";
import {
  buildControlEvent,
  buildPlanningHarness,
  buildServerRefusal,
  collectTexts,
} from "../support/planningControllerFakes";

const state: { harness?: ReturnType<typeof buildPlanningHarness> } = {};

/**
 * Builds the harness, lets the page read settle, and presses Complete Sprint.
 * @param options how the completion write answers
 * @returns the harness, with the completion dialog open
 */
const openCompletion = async (
  options: Parameters<typeof buildPlanningHarness>[0] = {},
): Promise<ReturnType<typeof buildPlanningHarness>> => {
  const harness = buildPlanningHarness(options);
  state.harness = harness;
  await flushPendingWork();
  harness.controller.onButtonCompleteInitiativePress();
  await flushPendingWork();
  return harness;
};

/**
 * Types the git facts into the completion dialog and presses Confirm.
 * @param harness the harness, with the completion dialog open
 * @returns resolves once the write settled
 */
const confirmCompletion = async (harness: ReturnType<typeof buildPlanningHarness>): Promise<void> => {
  const model = harness.readDialogModel(PAGE_DIALOG.COMPLETION_MODEL);
  model.setProperty("/mergeCommit", COMPLETION_INPUT.MERGE_COMMIT);
  model.setProperty("/tag", COMPLETION_INPUT.TAG);
  harness.controller.onButtonSubmitCompletionPress(buildControlEvent());
  await flushPendingWork();
};

QUnit.module("ProjectView completion dialog", hooks => {
  hooks.afterEach(() => {
    state.harness?.restore();
    state.harness = undefined;
  });

  QUnit.module("opening", () => {
    /** The open work is named before anything is written, so pressing Complete Sprint only opens the dialog. */
    QUnit.test("opens the completion fragment on a blank commit and tag, writing nothing", async assert => {
      const harness = await openCompletion();

      assert.deepEqual(
        harness.opened.map(entry => [entry.fragment, entry.model]),
        [[PAGE_DIALOG.COMPLETION_FRAGMENT, PAGE_DIALOG.COMPLETION_MODEL]],
      );
      assert.strictEqual(harness.opened[0].data.mergeCommit, "");
      assert.strictEqual(harness.opened[0].data.tag, "");
      assert.deepEqual(harness.writes, []);
      assert.deepEqual(harness.actions, [], "no FE-generated dialog is invoked");
    });

    /** A reopened dialog must not carry the last run's commit and tag into a different completion. */
    QUnit.test("reopens on a blank commit and tag after one was typed", async assert => {
      const harness = await openCompletion();
      harness.readDialogModel(PAGE_DIALOG.COMPLETION_MODEL).setProperty("/mergeCommit", COMPLETION_INPUT.MERGE_COMMIT);

      harness.controller.onButtonCompleteInitiativePress();
      await flushPendingWork();

      assert.strictEqual(harness.opened[1].data.mergeCommit, "");
    });

    /** The dialog names open work first so Sandro can back out; a Cancel that writes closes the sprint unasked. */
    QUnit.test("cancel closes the dialog without writing", async assert => {
      const harness = await openCompletion();

      harness.controller.onButtonCancelDialogPress(buildControlEvent());
      await flushPendingWork();

      assert.ok(harness.closed.includes(PAGE_DIALOG.COMPLETION_DIALOG_ID));
      assert.deepEqual(harness.writes, []);
    });
  });

  QUnit.module("confirming", () => {
    /** The completion carries the dialog's git facts; it closes and confirms once, with no second warning about open work. */
    QUnit.test("completes with the dialog's commit and tag, closes, and toasts once", async assert => {
      const harness = await openCompletion();

      await confirmCompletion(harness);

      assert.deepEqual(harness.writes, [
        ["complete", COMPLETION_INPUT.MERGE_COMMIT, COMPLETION_INPUT.TAG],
      ]);
      assert.ok(harness.closed.includes(PAGE_DIALOG.COMPLETION_DIALOG_ID), "the dialog closed");
      assert.deepEqual(
        harness.shown.map(call => call.method),
        ["showToast"],
        "a toast and no warning box",
      );
    });

    /** A refusal is read in the dialog; a box over it hides the inputs, and closing loses the typed facts. */
    QUnit.test("shows a refusal inline and keeps the dialog open, with no message box", async assert => {
      const harness = await openCompletion({ refusal: new Error(PLANNING_FAILURE.MERGE_COMMIT_REQUIRED) });

      await confirmCompletion(harness);

      const texts = collectTexts(harness.readDialogModel(PAGE_DIALOG.COMPLETION_MODEL).getData());
      assert.deepEqual(harness.closed, []);
      assert.deepEqual(harness.shown, [], "no message box opens");
      assert.ok(
        texts.some(text => text.includes(PLANNING_FAILURE.MERGE_COMMIT_REQUIRED)),
        "the dialog shows the refusal",
      );
      assert.strictEqual(
        harness.readDialogModel(PAGE_DIALOG.COMPLETION_MODEL).getProperty(PAGE_DIALOG.BUSY),
        false,
        "Confirm is pressable again, so the corrected facts can be resent",
      );
    });

    /** A refusal aimed at one field marks that input; a box would hide it, and the strip alone would not say which. */
    QUnit.test("keeps the dialog open and marks the field a refusal is aimed at", async assert => {
      const refusal = buildServerRefusal(PLANNING_FAILURE.MERGE_COMMIT_REQUIRED, {
        message: PLANNING_FAILURE.MERGE_COMMIT_REQUIRED,
        target: PLANNING_FAILURE.MERGE_COMMIT_TARGET,
      });
      const harness = await openCompletion({ refusal });

      await confirmCompletion(harness);

      const model = harness.readDialogModel(PAGE_DIALOG.COMPLETION_MODEL);
      assert.deepEqual(harness.closed, []);
      assert.deepEqual(harness.shown, [], "no message box opens");
      assert.deepEqual(model.getProperty("/fieldRefusals"), {
        [PLANNING_FAILURE.MERGE_COMMIT_TARGET]: PLANNING_FAILURE.MERGE_COMMIT_REQUIRED,
        [PLANNING_FAILURE.TAG_TARGET]: "",
      });
      assert.strictEqual(model.getProperty("/refusal"), "", "the strip stays hidden");
    });

    /** The server may prefix the target with the operation's path; unstripped, no input matches and the field goes unmarked. */
    QUnit.test("marks the field a path-prefixed target ends in", async assert => {
      const refusal = buildServerRefusal(PLANNING_FAILURE.MERGE_COMMIT_REQUIRED, {
        message: PLANNING_FAILURE.MERGE_COMMIT_REQUIRED,
        target: PLANNING_FAILURE.MERGE_COMMIT_PATH_TARGET,
      });
      const harness = await openCompletion({ refusal });

      await confirmCompletion(harness);

      assert.strictEqual(
        harness
          .readDialogModel(PAGE_DIALOG.COMPLETION_MODEL)
          .getProperty(`/fieldRefusals/${PLANNING_FAILURE.MERGE_COMMIT_TARGET}`),
        PLANNING_FAILURE.MERGE_COMMIT_REQUIRED,
      );
    });

    /** A target no input carries must fall back to the top strip; marking it would hide the strip and show the refusal nowhere. */
    QUnit.test("shows a refusal aimed at no dialog field at the top, marking no field", async assert => {
      const refusal = buildServerRefusal(PLANNING_FAILURE.MERGE_COMMIT_REQUIRED, {
        message: PLANNING_FAILURE.MERGE_COMMIT_REQUIRED,
        target: PLANNING_FAILURE.UNKNOWN_TARGET,
      });
      const harness = await openCompletion({ refusal });

      await confirmCompletion(harness);

      const model = harness.readDialogModel(PAGE_DIALOG.COMPLETION_MODEL);
      assert.deepEqual(model.getProperty("/fieldRefusals"), {
        [PLANNING_FAILURE.MERGE_COMMIT_TARGET]: "",
        [PLANNING_FAILURE.TAG_TARGET]: "",
      });
      assert.strictEqual(model.getProperty("/refusal"), PLANNING_FAILURE.MERGE_COMMIT_REQUIRED);
    });

    /** Every targeted refusal marks its own input with its own text; keeping one leaves the other field unmarked and its text shown nowhere. */
    QUnit.test("marks every field a folded refusal names and shows the untargeted one at the top", async assert => {
      const refusal = buildServerRefusal(PLANNING_FAILURE.SEVERAL_REFUSED, SERVER_REFUSAL.FOLDED);
      const harness = await openCompletion({ refusal });

      await confirmCompletion(harness);

      const model = harness.readDialogModel(PAGE_DIALOG.COMPLETION_MODEL);
      assert.deepEqual(model.getProperty("/fieldRefusals"), {
        [PLANNING_FAILURE.MERGE_COMMIT_TARGET]: PLANNING_FAILURE.MERGE_COMMIT_REQUIRED,
        [PLANNING_FAILURE.TAG_TARGET]: PLANNING_FAILURE.TAG_REQUIRED,
      });
      assert.strictEqual(model.getProperty("/refusal"), PLANNING_FAILURE.STORY_DUPLICATE);
    });

    /** A resend clears the last round's marks, so a field fixed since is not still shown as refused. */
    QUnit.test("clears every field mark when the dialog is sent again", async assert => {
      const harness = await openCompletion({ hold: true });
      const model = harness.readDialogModel(PAGE_DIALOG.COMPLETION_MODEL);
      model.setProperty("/fieldRefusals", {
        [PLANNING_FAILURE.MERGE_COMMIT_TARGET]: PLANNING_FAILURE.MERGE_COMMIT_REQUIRED,
        [PLANNING_FAILURE.TAG_TARGET]: PLANNING_FAILURE.TAG_REQUIRED,
      });

      await confirmCompletion(harness);
      const marksInFlight = model.getProperty("/fieldRefusals") as unknown;
      harness.resolveWrite();
      await flushPendingWork();

      assert.deepEqual(marksInFlight, {
        [PLANNING_FAILURE.MERGE_COMMIT_TARGET]: "",
        [PLANNING_FAILURE.TAG_TARGET]: "",
      });
    });

    /** A second press while the transition is in flight completes twice; Confirm is busy until the response. */
    QUnit.test("holds Confirm busy from the request until the response", async assert => {
      const harness = await openCompletion({ hold: true });
      const model = harness.readDialogModel(PAGE_DIALOG.COMPLETION_MODEL);

      await confirmCompletion(harness);
      const busyInFlight = model.getProperty(PAGE_DIALOG.BUSY) as unknown;
      harness.resolveWrite();
      await flushPendingWork();

      assert.strictEqual(busyInFlight, true);
      assert.strictEqual(model.getProperty(PAGE_DIALOG.BUSY), false);
    });
  });
});
