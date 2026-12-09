/// <reference types="qunit" />
import { SPRINT_PLANNING } from "com/lifeos/projecttracker/projectview/model/constants";

import {
  ADDED_STORY,
  FRICEW_TYPE,
  PLANNING_ID,
  PLANNING_NAME,
  SPRINT_STORIES,
  STORY_ID,
} from "../data/constants";
import { planningWrite } from "../data/planningController";
import {
  buildControlEvent,
  buildPlanningHarness,
  buildRowControl,
  openPlanningDialog,
} from "../support/planningControllerFakes";
import { flushPromises } from "../support/projectViewFakes";
import { buildDialogPress } from "../support/headerWriteFakes";
import { buildSprintStories } from "../support/sprintPlanningFakes";

const state: { restore: () => void } = { restore: () => undefined };

const readRows = (harness: ReturnType<typeof buildPlanningHarness>) =>
  harness.dialogModel.getProperty("/rows") as {
    storyId: string;
    fricewType: string;
    shipsUi: boolean | null;
    duplicate?: boolean;
  }[];

QUnit.module("ProjectView planning dialog", hooks => {
  hooks.afterEach(() => {
    state.restore();
  });

  QUnit.module("opening", () => {
    /** Plan Sprint must open over a fresh read of the page, in plan mode, with one blank row. */
    QUnit.test("opens in Plan Sprint mode on one empty row", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      const data = await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());

      assert.strictEqual(harness.opened[0].fragment, SPRINT_PLANNING.FRAGMENT);
      assert.strictEqual(data.mode, SPRINT_PLANNING.MODE.PLAN);
      assert.strictEqual(readRows(harness).length, 1);
    });

    /** Add Story must open in story mode targeting the current sprint. */
    QUnit.test("opens in Add Story mode on the current sprint", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      const data = await openPlanningDialog(harness, () => harness.controller.onButtonAddStoryPress());

      assert.strictEqual(data.mode, SPRINT_PLANNING.MODE.STORY);
      assert.strictEqual(data.targetId, PLANNING_ID.CURRENT);
    });
  });

  QUnit.module("editing rows", () => {
    /** Add row must append a blank row after the typed ones, never replace them. */
    QUnit.test("adds an empty row at the end", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());
      harness.controller.onButtonAddStoryRowPress(buildDialogPress({}) as never);

      assert.strictEqual(readRows(harness).length, 2);
    });

    /** Removing a row must drop that row only and keep the rest in order. */
    QUnit.test("removes the pressed row", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());
      harness.controller.onButtonAddStoryRowPress(buildDialogPress({}) as never);
      harness.dialogModel.setProperty("/rows/1/storyId", planningWrite.typedStoryId);
      harness.controller.onButtonRemoveStoryRowPress(
        buildControlEvent(buildRowControl(harness.dialogModel, 0)) as never,
      );

      assert.deepEqual(
        readRows(harness).map(row => row.storyId),
        [planningWrite.typedStoryId],
      );
    });

    /** Dropping a row on another must reorder the rows, since positions follow the final order. */
    QUnit.test("moves a dragged row onto the row it is dropped on", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());
      harness.dialogModel.setProperty("/rows", buildSprintStories());
      harness.controller.onDragDropInfoDrop(
        buildControlEvent(
          {},
          {
            draggedControl: buildRowControl(harness.dialogModel, 2),
            droppedControl: buildRowControl(harness.dialogModel, 0),
          },
        ) as never,
      );

      assert.deepEqual(
        readRows(harness).map(row => row.storyId),
        [...SPRINT_STORIES.LAST_MOVED_FIRST],
      );
    });

    /** Add Story writes only the first row, so switching to it must drop the rest rather than leave them on screen unsent. */
    QUnit.test("keeps only the first row when switched to Add Story", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());
      harness.dialogModel.setProperty("/rows", buildSprintStories());
      harness.controller.onSegmentedButtonModeSelectionChange(
        buildControlEvent(buildRowControl(harness.dialogModel, 0), {
          item: { getKey: () => SPRINT_PLANNING.MODE.STORY },
        }) as never,
      );

      assert.deepEqual(
        readRows(harness).map(row => row.storyId),
        [SPRINT_STORIES.TYPED_ORDER[0]],
      );
    });

    /** A story ID taken elsewhere must be flagged on its row as it is typed. */
    QUnit.test("flags a typed story ID that is already taken", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());
      harness.controller.onInputStoryIdLiveChange(
        buildControlEvent(buildRowControl(harness.dialogModel, 0), {
          value: STORY_ID.TAKEN_IN_CURRENT,
        }) as never,
      );

      assert.strictEqual(readRows(harness)[0].storyId, STORY_ID.TAKEN_IN_CURRENT);
      assert.strictEqual(readRows(harness)[0].duplicate, true);
    });

    /** Picking Form must tick Ships UI as an editable pre-fill. */
    QUnit.test("ticks Ships UI when a Form type is picked", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());
      harness.controller.onSelectFricewTypeChange(
        buildControlEvent(buildRowControl(harness.dialogModel, 0), {
          selectedItem: { getKey: () => FRICEW_TYPE.FORM },
        }) as never,
      );

      assert.strictEqual(readRows(harness)[0].fricewType, FRICEW_TYPE.FORM);
      assert.strictEqual(readRows(harness)[0].shipsUi, true);
    });
  });

  QUnit.module("saving", () => {
    /** Plan Sprint must send the sprint's name, goal, branch and the rows' four fields. */
    QUnit.test("plans the sprint with the dialog's rows", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());
      harness.dialogModel.setProperty("/goal", planningWrite.goal);
      harness.dialogModel.setProperty("/rows/0", { ...ADDED_STORY, duplicate: false });
      harness.controller.onButtonSubmitSprintPlanningPress(buildDialogPress({}) as never);
      await flushPromises();

      assert.strictEqual(harness.planCalls[0][0], "plan");
      assert.deepEqual(harness.planCalls[0][1], {
        name: PLANNING_NAME.NEXT,
        goal: planningWrite.goal,
        branch: PLANNING_NAME.NEXT_BRANCH,
        stories: [{ ...ADDED_STORY }],
      });
      assert.deepEqual(harness.toasts.length, 1);
    });

    /** Open work left behind must be shown as a warning, never as a plain confirmation. */
    QUnit.test("shows the save's warnings instead of the confirmation", async assert => {
      const harness = buildPlanningHarness([planningWrite.warning], null);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());
      harness.dialogModel.setProperty("/rows/0", { ...ADDED_STORY, duplicate: false });
      harness.controller.onButtonSubmitSprintPlanningPress(buildDialogPress({}) as never);
      await flushPromises();

      assert.strictEqual(harness.warnings.length, 1);
      assert.deepEqual(harness.toasts, []);
    });

    /** Add Story must send one story to the picked sprint, not plan a sprint. */
    QUnit.test("adds the story to the picked sprint", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonAddStoryPress());
      harness.dialogModel.setProperty("/targetId", PLANNING_ID.PRIOR_ACTIVE);
      harness.dialogModel.setProperty("/rows/0", { ...ADDED_STORY, duplicate: false });
      harness.controller.onButtonSubmitSprintPlanningPress(buildDialogPress({}) as never);
      await flushPromises();

      assert.deepEqual(harness.planCalls[0], ["story", PLANNING_ID.PRIOR_ACTIVE, { ...ADDED_STORY }]);
    });

    /** An unanswered row is named before anything is sent; sending it earns a vague server refusal instead. */
    QUnit.test("names the unanswered fields and sends nothing", async assert => {
      const harness = buildPlanningHarness([], null);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());
      harness.controller.onButtonSubmitSprintPlanningPress(buildDialogPress({}) as never);
      await flushPromises();

      assert.deepEqual(harness.planCalls, []);
      assert.strictEqual(harness.warnings.length, 1);
      assert.deepEqual(harness.closed, []);
    });

    /** A refused plan must keep the dialog open and say why. */
    QUnit.test("keeps the dialog open on a refusal", async assert => {
      const harness = buildPlanningHarness([], planningWrite.refusal);
      state.restore = harness.restore;
      await openPlanningDialog(harness, () => harness.controller.onButtonPlanSprintPress());
      harness.dialogModel.setProperty("/rows/0", { ...ADDED_STORY, duplicate: false });
      harness.controller.onButtonSubmitSprintPlanningPress(buildDialogPress({}) as never);
      await flushPromises();

      assert.strictEqual(harness.warnings.length, 1);
      assert.deepEqual(harness.closed, []);
    });
  });
});
